"""
Swasthara AI — Integration Router (Production version)
Allocations are now persisted in the `allocations` table in Neon.
"""

import httpx
import logging
import os
import uuid
from typing import Optional, List, Dict, Any
from jose import jwt
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.ext.asyncio import AsyncSession

import sys
from pathlib import Path

_root = str(Path(__file__).resolve().parent.parent)
if _root not in sys.path:
    sys.path.insert(0, _root)

from database.engine import get_db
from database import crud
from app.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

# ─── External Backend Config ─────────────────────────────────────────────────
EXTERNAL_CALL_TIMEOUT = 10.0


# ─── Schemas ──────────────────────────────────────────────────────────────────
class TriageDataPayload(BaseModel):
    triage_level: int
    triage_description: str
    confidence_score: float
    recommended_action: str
    time_to_treatment: str
    is_emergency: bool
    suspected_conditions: Optional[List[Dict[str, Any]]] = None
    immediate_actions: Optional[List[str]] = None


class FacilitySelectedRequest(BaseModel):
    session_id:       str
    facility_id:      str
    facility_name:    str
    facility_type:    str
    facility_address: Optional[str] = None
    facility_phone:   Optional[str] = None
    distance_km:      Optional[float] = None
    triage_level:     int
    action:           str
    triage_data:      Optional[TriageDataPayload] = None
    symptoms:         Optional[List[Dict[str, Any]]] = None
    icd_matches:      Optional[List[Dict[str, Any]]] = None
    timestamp:        str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class FacilitySelectedResponse(BaseModel):
    status:           str
    message:          str
    reference_id:     Optional[str] = None
    estimated_wait:   Optional[int] = None
    confirmation_url: Optional[str] = None


class AllocationStatusResponse(BaseModel):
    session_id:     str
    status:         str
    reference_id:   Optional[str] = None
    message:        Optional[str] = None
    updated_at:     Optional[str] = None


class AllocationCallback(BaseModel):
    session_id:    str
    reference_id:  str
    status:        str
    message:       Optional[str] = None
    bed_type:      Optional[str] = None
    appointment_dt: Optional[str] = None

class ReferralTokenRequest(BaseModel):
    session_id: str
    triage_level: int
    facility_id: Optional[str] = None

class ReferralTokenResponse(BaseModel):
    token: str
    expires_at: datetime
    hospital_url: str


class AppointmentResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str = Field(..., alias="_id")
    session_id: str
    facility_id: str
    facility_name: str
    facility_type: str
    facility_address: Optional[str] = None
    facility_phone: Optional[str] = None
    facility_lat: Optional[float] = None
    facility_lng: Optional[float] = None
    reference_id: str
    status: str
    distance_km: Optional[float] = None
    appointment_dt: Optional[str] = None
    created_at: str
    updated_at: Optional[str] = None


class AppointmentsListResponse(BaseModel):
    appointments: List[AppointmentResponse]


class CancelAppointmentRequest(BaseModel):
    session_id: str


class CancelAppointmentResponse(BaseModel):
    success: bool
    message: str


# ─── Helpers ──────────────────────────────────────────────────────────────────
async def _forward_to_external_backend(payload: dict, path: str) -> Optional[dict]:
    base_url = settings.get_backend_base_url()
    if not base_url:
        return None
    if not settings.swasthara_api_secret:
        logger.error("[Integration] SWASTHARA_API_SECRET is missing")
        return None
    url = f"{base_url}{path}"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {settings.swasthara_api_secret}"
    }
    try:
        async with httpx.AsyncClient(timeout=EXTERNAL_CALL_TIMEOUT) as client:
            resp = await client.post(url, json=payload, headers=headers)
            resp.raise_for_status()
            return resp.json()
    except Exception as e:
        logger.error(f"[Integration] External backend call failed: {e}")
        return None


async def _handle_bed_allocation(
    db: AsyncSession, req: FacilitySelectedRequest
) -> FacilitySelectedResponse:
    ref = f"BED-{uuid.uuid4().hex[:8].upper()}"
    bed_type = "ICU" if req.triage_level == 1 else ("Emergency" if req.triage_level == 2 else "Normal")
    await crud.upsert_allocation(
        db,
        session_id=req.session_id,
        reference_id=ref,
        facility_id=req.facility_id,
        facility_name=req.facility_name,
        facility_type=req.facility_type,
        facility_address=req.facility_address,
        facility_phone=req.facility_phone,
        distance_km=req.distance_km,
        status="pending",
        bed_type=bed_type,
    )
    return FacilitySelectedResponse(
        status="accepted",
        message=f"{bed_type} bed requested at {req.facility_name}. Ref: {ref}",
        reference_id=ref,
        estimated_wait=5,
        confirmation_url=f"https://swasthara.ai/confirm/{ref}",
    )


async def _handle_appointment_schedule(
    db: AsyncSession, req: FacilitySelectedRequest
) -> FacilitySelectedResponse:
    ref = f"APT-{uuid.uuid4().hex[:8].upper()}"
    await crud.upsert_allocation(
        db,
        session_id=req.session_id,
        reference_id=ref,
        facility_id=req.facility_id,
        facility_name=req.facility_name,
        facility_type=req.facility_type,
        facility_address=req.facility_address,
        facility_phone=req.facility_phone,
        distance_km=req.distance_km,
        status="pending",
    )
    return FacilitySelectedResponse(
        status="accepted",
        message=f"Appointment scheduled at {req.facility_name}. Ref: {ref}",
        reference_id=ref,
        estimated_wait=req.triage_level * 10,
        confirmation_url=f"https://swasthara.ai/confirm/{ref}",
    )


# ─── Endpoints ────────────────────────────────────────────────────────────────
@router.post("/facility-selected", response_model=FacilitySelectedResponse)
async def facility_selected(
    req: FacilitySelectedRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    logger.info(f"[Integration] facility-selected | session={req.session_id} facility={req.facility_id}")

    # Forward to the Next.js Hospital Terminal app
    if settings.get_backend_base_url():
        patient_session = await crud.get_session(db, req.session_id)
        p_info = patient_session.patient_info if patient_session else {}
        forward_payload = {
            "facilityId": req.facility_id,
            "patientId": req.session_id,
            "patientName": p_info.get("name", "Unknown Patient"),
            "patientPhone": p_info.get("contact", "Not Provided"),
            "age": p_info.get("age", 30),
            "gender": p_info.get("gender", "other"),
            "condition": req.triage_data.recommended_action if req.triage_data is not None else "General Triage",
            "action": req.action,
            "triage_level": req.triage_level,
            "notes": req.triage_data.recommended_action if req.triage_data is not None else "AI Allocated"
        }
        if os.environ.get("AWS_LAMBDA_RUNTIME_API") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
            # Lambda freezes immediately after returning HTTP response, so
            # BackgroundTasks would be dropped mid-flight.
            await _forward_to_external_backend(forward_payload, "/api/swasthara/allocate")
        else:
            background_tasks.add_task(
                _forward_to_external_backend,
                payload=forward_payload,
                path="/api/swasthara/allocate",
            )

    if req.action == "allocate_bed":
        result = await _handle_bed_allocation(db, req)
    else:
        result = await _handle_appointment_schedule(db, req)

    await db.commit()
    return result


@router.get("/allocation-status/{session_id}", response_model=AllocationStatusResponse)
async def allocation_status(session_id: str, db: AsyncSession = Depends(get_db)):

    record = await crud.get_allocation(db, session_id)
    if not record:
        raise HTTPException(status_code=404, detail="No pending allocation found for this session")

    return AllocationStatusResponse(
        session_id=session_id,
        status=record.status,
        reference_id=record.reference_id,
        message="Awaiting confirmation from facility",
        updated_at=record.updated_at.isoformat() if record.updated_at else None,
    )


@router.post("/allocation-callback")
async def allocation_callback(cb: AllocationCallback, db: AsyncSession = Depends(get_db)):
    logger.info(f"[Integration] callback | session={cb.session_id} ref={cb.reference_id} status={cb.status}")
    await crud.upsert_allocation(
        db,
        session_id=cb.session_id,
        reference_id=cb.reference_id,
        status=cb.status,
        message=cb.message,
        bed_type=cb.bed_type,
        appointment_dt=cb.appointment_dt,
    )
    await db.commit()
    return {"received": True, "session_id": cb.session_id}


@router.post("/generate-referral", response_model=ReferralTokenResponse)
async def generate_referral(req: ReferralTokenRequest, db: AsyncSession = Depends(get_db)):
    """
    Generate a secure HMAC-signed referral token for the Hospital Terminal.
    """
    if not settings.swasthara_api_secret:
        raise HTTPException(status_code=500, detail="API Secret not configured")

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=15)
    
    payload = {
        "session_id": req.session_id,
        "triage_level": req.triage_level,
        "facility_id": req.facility_id,
        "source": "swasthara-chatbot",
        "exp": int(expires_at.timestamp()),
        "iat": int(datetime.now(timezone.utc).timestamp()),
        "iss": "swasthara-ai-chatbot"
    }
    
    token = jwt.encode(payload, settings.swasthara_api_secret, algorithm="HS256")
    
    # Construct the hospital app URL with the token
    # Defaulting to localhost:3010 if not configured
    base_url = settings.external_backend_base_url or "http://localhost:3000"
    hospital_redirect_url = f"{base_url.rstrip('/')}/login?referral_token={token}&source=swasthara-chatbot"
    
    return ReferralTokenResponse(
        token=token,
        expires_at=expires_at,
        hospital_url=hospital_redirect_url
    )


@router.get("/health")
async def integration_health():
    if not settings.external_backend_base_url:
        return {"integration_mode": "stub", "external_backend": None, "status": "stub mode"}
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.get(f"{settings.external_backend_base_url.rstrip('/')}/health")
            return {
                "integration_mode": "live",
                "external_backend": settings.external_backend_base_url,
                "status": "connected" if r.status_code < 400 else "error",
            }
    except Exception as e:
        return {"integration_mode": "live", "external_backend": settings.external_backend_base_url, "status": "unreachable", "error": str(e)}


@router.get("/appointments/{session_id}", response_model=AppointmentsListResponse)
async def get_appointments(session_id: str, db: AsyncSession = Depends(get_db)):
    """Get all appointments for a session"""
    allocations = await crud.get_allocations_by_session(db, session_id)
    
    appointments = []
    for alloc in allocations:
        if alloc.reference_id and alloc.reference_id.startswith("APT-"):
            appointments.append(AppointmentResponse(
                _id=alloc.id,
                session_id=alloc.session_id,
                facility_id=alloc.facility_id,
                facility_name=alloc.facility_name or "Unknown Facility",
                facility_type=alloc.facility_type or "clinic",
                facility_address=alloc.facility_address,
                facility_phone=alloc.facility_phone,
                facility_lat=alloc.facility_lat,
                facility_lng=alloc.facility_lng,
                reference_id=alloc.reference_id,
                status=alloc.status,
                distance_km=alloc.distance_km,
                appointment_dt=alloc.appointment_dt.isoformat() if hasattr(alloc.appointment_dt, "isoformat") else alloc.appointment_dt,
                created_at=alloc.created_at.isoformat() if alloc.created_at else "",
                updated_at=alloc.updated_at.isoformat() if alloc.updated_at else None,
            ))
    
    return AppointmentsListResponse(appointments=appointments)


@router.post("/appointments/{appointment_id}/cancel", response_model=CancelAppointmentResponse)
async def cancel_appointment(
    appointment_id: str,
    req: CancelAppointmentRequest,
    db: AsyncSession = Depends(get_db)
):
    """Cancel an appointment"""
    allocation = await crud.get_allocation(db, req.session_id)
    if not allocation or allocation.id != appointment_id:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    if not allocation.reference_id or not allocation.reference_id.startswith("APT-"):
        raise HTTPException(status_code=400, detail="Not an appointment")
    
    await crud.upsert_allocation(
        db,
        session_id=req.session_id,
        reference_id=allocation.reference_id,
        status="cancelled",
        message="Cancelled by user",
    )
    await db.commit()
    
    return CancelAppointmentResponse(success=True, message="Appointment cancelled successfully")
