"""
Chat Session Manager — Production version backed by Neon (PostgreSQL).
Sessions + messages are persisted to DB. An in-memory write-through cache
avoids a DB round-trip on every chat token.
"""

import re
import uuid
from typing import Dict, Optional, List, Any
from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from database import crud
from models.schemas import (
    ConversationSession, ChatResponse, DetectedSymptom,
    SymptomSeverity, TriageLevel,
    FacilityResponse, FacilityType, AmbulanceDispatch, AmbulanceStatus,
)
from services.symptom_nlp import symptom_processor
from services.external_nlp import get_term_extraction_service
from ml.triage_engine import triage_engine
from services.facility_service import facility_service, ambulance_service


# ─── Write-Through Cache ──────────────────────────────────────────────────────
# Keeps hot sessions in memory; DB is the source of truth.
_session_cache: Dict[str, ConversationSession] = {}


GREETING_MESSAGE = """Hello! I'm Swasthara AI, your intelligent health assistant. 🏥

I'm here to help assess your symptoms and connect you with the right medical care.

**Please describe what symptoms you're experiencing.** You can speak naturally — for example:
- *"I have a severe headache and feel dizzy"*
- *"My chest hurts and I'm having trouble breathing"*
- *"I've had fever and cough for 3 days"*

I'll analyze your symptoms, assess urgency, and help you find the right care. What are you experiencing?"""

AMBULANCE_CONFIRMATION = """🚨 **Based on your symptoms, this appears to be a medical emergency.**

I'd like to dispatch an ambulance to your location immediately.

**Nearest ambulance ETA: {eta} minutes**
**It will take you to: {hospital}**

**Do you confirm you want me to call an ambulance?**
Reply **YES** to confirm or **NO** to decline."""

AMBULANCE_DISPATCHED = """✅ **Ambulance Dispatched!**

🚑 **Ambulance ID:** {ambulance_id}
👨‍⚕️ **Driver:** {driver_name}
📞 **Driver Contact:** {driver_contact}
⏱️ **ETA:** {eta} minutes
🏥 **Destination:** {hospital}
🔗 **Track here:** {tracking_url}

**While waiting:**
{immediate_actions}

Stay calm and keep this chat open. Help is on the way! 🏥"""


def _format_list(items: List[str]) -> str:
    return "\n".join(f"• {item}" for item in items)


async def _get_or_create_session(
    db: AsyncSession, session_id: str
) -> ConversationSession:
    """Return from cache or create in DB."""
    if session_id in _session_cache:
        return _session_cache[session_id]

    db_sess = await crud.get_session(db, session_id)
    if db_sess is None:
        db_sess = await crud.create_session(db, session_id)
        await db.commit()
        db_messages = []
    else:
        # Never touch db_sess.messages (lazy sync IO crashes async).
        # Load message rows with an explicit async query instead.
        db_messages = await crud.get_messages(db, session_id)

    session = ConversationSession(
        session_id=db_sess.session_id,
        current_stage=db_sess.current_stage,
        location=db_sess.location,
        patient_info=db_sess.patient_info or {},
        collected_symptoms=[],            # rebuilt from NLP on each turn (lightweight)
        symptom_durations=db_sess.symptom_durations or {},
        ambulance_requested=db_sess.ambulance_requested,
        triage_completed=db_sess.triage_completed,
        messages=[
            {"role": m.role, "content": m.content, "timestamp": m.created_at.isoformat()}
            for m in (db_messages or [])
        ],
    )
    _session_cache[session_id] = session
    return session


async def _persist_session(db: AsyncSession, session: ConversationSession) -> None:
    """Write session state back to DB (without messages — those are rows)."""
    await crud.update_session(
        db,
        session.session_id,
        current_stage=session.current_stage,
        location=session.location,
        patient_info=session.patient_info,
        symptom_durations=session.symptom_durations,
        ambulance_requested=session.ambulance_requested,
        triage_completed=session.triage_completed,
    )


def _determine_response_message(session, analysis, triage_result, facilities, ambulance_info) -> str:
    parts = []
    if not analysis.detected_symptoms:
        parts.append("I didn't quite catch specific symptoms. Could you describe what you're feeling in more detail?")
        if analysis.follow_up_questions:
            parts.append("\n" + analysis.follow_up_questions[0])
        return "\n".join(parts)

    symptom_names = [s.layman_term for s in analysis.detected_symptoms[:3]]
    parts.append(f"I can see you're experiencing: **{', '.join(symptom_names)}**.")
    parts.append(f"\n📋 **Medical Assessment:** {analysis.medical_summary}")

    if triage_result:
        triage_emoji = {1: "🔴", 2: "🟠", 3: "🟡", 4: "🟢", 5: "🔵"}
        emoji = triage_emoji.get(triage_result.triage_level.value, "⚪")
        parts.append(f"\n{emoji} **Triage Level {triage_result.triage_level.value}:** {triage_result.triage_description}")
        parts.append(f"**Recommended Action:** {triage_result.recommended_action}")
        parts.append(f"**Time to Treatment:** {triage_result.time_to_treatment}")
        if triage_result.suspected_conditions:
            cond_names = [c["name"] for c in triage_result.suspected_conditions[:2]]
            parts.append(f"\n**Possible Conditions:** {', '.join(cond_names)}")
        if triage_result.immediate_actions:
            parts.append(f"\n**What to do now:**\n{_format_list(triage_result.immediate_actions[:3])}")

    if facilities:
        parts.append(f"\n\n🏥 **Nearby Facilities:**")
        for i, fac in enumerate(facilities[:3], 1):
            icon = "🏥" if fac.facility_type.value == "hospital" else "🏨"
            parts.append(f"{icon} **{i}. {fac.facility_name}** ({fac.distance_km} km away)")
            parts.append(f"   📞 {fac.phone} | ⏱️ ~{fac.wait_time_mins} min wait")

    if analysis.follow_up_questions and session.current_stage == "symptom_collection":
        parts.append(f"\n\n💬 **A few more questions to help me:**")
        for q in analysis.follow_up_questions[:2]:
            parts.append(f"• {q}")

    return "\n".join(parts)


async def process_chat_message(
    db: AsyncSession,
    session_id: str,
    message: str,
    user_location: Optional[Dict] = None,
) -> ChatResponse:
    """Main chat message processor — fully DB-backed."""
    session = await _get_or_create_session(db, session_id)

    if user_location:
        session.location = user_location

    location = session.location or {"lat": 19.0760, "lng": 72.8777}

    # Persist user message
    await crud.add_message(db, session_id, "user", message)
    session.messages.append({"role": "user", "content": message, "timestamp": datetime.now().isoformat()})

    # Handle greeting — ONLY for actual greetings. The web UI already shows a
    # greeting locally, so a first message describing symptoms must go
    # straight to triage instead of being answered with the greeting again
    # (which silently discarded the symptoms — collected symptoms are rebuilt
    # per turn, so the first-turn symptoms were lost).
    if session.current_stage == "greeting" and len(session.messages) <= 1:
        _is_greeting = bool(
            re.match(r"\s*(hi|hello|hey|namaste|good\s+(morning|afternoon|evening))\b", message.lower())
        )
        _first_analysis = symptom_processor.analyze(message) if not _is_greeting else None
        _has_symptoms = bool(_first_analysis and _first_analysis.detected_symptoms)
        if _is_greeting and not _has_symptoms:
            session.current_stage = "symptom_collection"
            await crud.add_message(db, session_id, "assistant", GREETING_MESSAGE)
            await _persist_session(db, session)
            await db.commit()
            _session_cache[session_id] = session
            return ChatResponse(session_id=session_id, message=GREETING_MESSAGE, conversation_stage="greeting")
        # Symptom-bearing first message: advance stage and fall through to triage.
        session.current_stage = "symptom_collection"

    # Handle ambulance confirmation
    if session.ambulance_requested:
        return await _handle_ambulance_confirmation(db, session, message, location)

    is_emergency = symptom_processor.check_emergency_keywords(message)
    
    # Use term extraction service (external AI + built-in failsafe)
    # External AI only extracts terms aligned with matcher patterns
    # Triage calculation is done by GNN+ANN+Decision Tree in triage_engine.py
    term_extractor = get_term_extraction_service()
    symptoms, severities, durations, nlp_metadata = await term_extractor.process_patient_text(message)
    
    # Convert term extraction results to symptom analysis format
    analysis = symptom_processor.analyze(message)
    
    # Merge extracted terms with built-in analysis
    if symptoms:
        from models.schemas import DetectedSymptom, SymptomSeverity
        existing_terms = {s.medical_term for s in analysis.detected_symptoms}
        for symptom, severity, duration in zip(symptoms, severities.values(), durations.values()):
            if symptom not in existing_terms:
                analysis.detected_symptoms.append(DetectedSymptom(
                    raw_text=symptom,
                    medical_term=symptom,
                    layman_term=symptom,
                    severity=SymptomSeverity(severity) if severity in ["mild", "moderate", "severe", "critical"] else SymptomSeverity.MODERATE,
                    duration_mentioned=duration,
                    confidence=0.8  # Default confidence for extracted terms
                ))
                existing_terms.add(symptom)

    existing_terms = {s.medical_term for s in session.collected_symptoms}
    for symptom in analysis.detected_symptoms:
        if symptom.medical_term not in existing_terms:
            session.collected_symptoms.append(symptom)
            existing_terms.add(symptom.medical_term)

    for symptom in analysis.detected_symptoms:
        if symptom.duration_mentioned:
            session.symptom_durations[symptom.raw_text] = symptom.duration_mentioned

    triage_result = None
    if session.collected_symptoms:
        symptom_names = [s.raw_text for s in session.collected_symptoms]
        severities = {s.raw_text: s.severity.value for s in session.collected_symptoms}
        durations = session.symptom_durations
        
        # Use NLP metadata for enhanced triage (vitals, demographics, emergency indicators)
        # TRIAGE CALCULATION is still done by GNN+ANN+Decision Tree in triage_engine.py
        nlp_vitals = nlp_metadata.get("vitals", {})
        nlp_demographics = nlp_metadata.get("demographics", {})
        emergency_indicators = nlp_metadata.get("emergency_indicators", [])
        
        # Add patient info from NLP if not already present
        if nlp_demographics.get("age") and not session.patient_info.get("age"):
            session.patient_info["age"] = nlp_demographics["age"]
        if nlp_demographics.get("gender") and not session.patient_info.get("gender"):
            session.patient_info["gender"] = nlp_demographics["gender"]
        if nlp_vitals and not session.patient_info.get("vitals"):
            session.patient_info["vitals"] = nlp_vitals
        if emergency_indicators:
            session.patient_info["emergency_indicators"] = emergency_indicators
        
        triage_result = await run_in_threadpool(
            triage_engine.predict,
            symptoms=symptom_names,
            symptom_severities=severities,
            symptom_durations=durations,
            full_text=message,
            patient_age=session.patient_info.get("age"),
            vital_signs=session.patient_info.get("vitals"),
            medical_history=session.patient_info.get("medical_history", []),
        )
        session.triage_completed = True

    facilities = []
    if triage_result:
        try:
            facilities = await facility_service.search_nearby(
                db, user_location=location, triage_level=triage_result.triage_level.value, max_results=3
            )
        except Exception:
            pass

    requires_ambulance_confirmation = False
    ambulance_info = None

    if is_emergency or (triage_result and triage_result.triage_level.value <= 2):
        ambulance_info = await ambulance_service.check_ambulance_availability(db, location)
        if ambulance_info["available"] and not session.ambulance_requested:
            session.ambulance_requested = True
            session.current_stage = "ambulance_confirmation"
            requires_ambulance_confirmation = True

    if requires_ambulance_confirmation and ambulance_info:
        emerg_facilities = await facility_service.get_emergency_facilities(db, location)
        hospital_name = emerg_facilities[0].facility_name if emerg_facilities else "Nearest Emergency Hospital"
        message_text = AMBULANCE_CONFIRMATION.format(
            eta=ambulance_info.get("estimated_eta_mins") or 10,
            hospital=hospital_name,
        )
        triage_info = None
        if triage_result:
            triage_info = {
                "level": triage_result.triage_level.value,
                "description": triage_result.triage_description,
                "confidence": triage_result.confidence_score,
            }
    else:
        message_text = _determine_response_message(session, analysis, triage_result, facilities, ambulance_info)
        triage_info = None

    if session.current_stage == "symptom_collection" and len(session.messages) > 4:
        session.current_stage = "detail_collection"

    triage_payload = None
    if triage_result:
        td = triage_result.model_dump()
        for key in ("gnn_score", "ann_score", "dt_score", "ensemble_score"):
            td.pop(key, None)
        triage_payload = td

    await crud.add_message(db, session_id, "assistant", message_text)
    session.messages.append({"role": "assistant", "content": message_text})
    await _persist_session(db, session)
    await db.commit()
    _session_cache[session_id] = session

    return ChatResponse(
        session_id=session_id,
        message=message_text,
        symptom_analysis=analysis,
        triage_result=triage_payload,
        facility_suggestions=[f.model_dump() for f in facilities[:3]] if facilities else None,
        ambulance_available=ambulance_info["available"] if ambulance_info else None,
        requires_ambulance_confirmation=requires_ambulance_confirmation,
        conversation_stage=session.current_stage,
    )


async def _handle_ambulance_confirmation(
    db: AsyncSession,
    session: ConversationSession,
    message: str,
    location: Dict,
) -> ChatResponse:
    # Affirmative/negative word tokens only — a plain substring check
    # ("yes" in "yesterday") misfires on phrases like "no, I am okay".
    tokens = set(re.findall(r"[a-z']+", message.lower()))
    affirmative = {"yes", "y", "confirm", "confirmed", "ok", "okay", "please", "dispatch", "call", "go", "do"}
    negative = {"no", "not", "n't", "nope", "stop", "cancel", "never", "nothing", "never mind"}
    confirmed = bool(tokens & affirmative) and not (tokens & negative)

    if confirmed:
        dispatch = await ambulance_service.dispatch_ambulance(
            db, user_location=location, triage_level=1,
            patient_condition="Emergency - dispatched via AI triage",
        )
        if dispatch:
            from ml.triage_engine import TRIAGE_ACTIONS
            actions = TRIAGE_ACTIONS[1]["immediate_actions"]
            message_text = AMBULANCE_DISPATCHED.format(
                ambulance_id=dispatch.ambulance_id,
                driver_name=dispatch.driver_name,
                driver_contact=dispatch.driver_contact,
                eta=dispatch.estimated_arrival_mins,
                hospital=dispatch.hospital_name,
                tracking_url=dispatch.tracking_url,
                immediate_actions=_format_list(actions[:4]),
            )
        else:
            message_text = "⚠️ No ambulances are currently available. Please call **108** (Emergency) or **112** immediately!"
        session.current_stage = "ambulance_dispatched"
        session.ambulance_requested = False
    else:
        message_text = """Understood. I won't dispatch an ambulance.

However, **please take your symptoms seriously.** Based on your triage level, I strongly recommend:
• Going to the nearest Emergency Department immediately
• Asking someone to drive you there
• Calling 108 if your condition worsens

Is there anything else I can help you with? 🏥"""
        session.current_stage = "symptom_collection"
        session.ambulance_requested = False

    # User message already persisted by process_chat_message — only store the reply.
    await crud.add_message(db, session.session_id, "assistant", message_text)
    await _persist_session(db, session)
    await db.commit()
    _session_cache[session.session_id] = session

    return ChatResponse(
        session_id=session.session_id,
        message=message_text,
        conversation_stage=session.current_stage,
    )


async def get_session(db: AsyncSession, session_id: str) -> Optional[ConversationSession]:
    if session_id in _session_cache:
        return _session_cache[session_id]
    return None


async def create_session(db: AsyncSession, location: Optional[Dict] = None) -> str:
    session_id = str(uuid.uuid4())
    await crud.create_session(db, session_id, location)
    await db.commit()
    return session_id
