"""
Symptom NLP Processing Service
- Detects symptoms from natural language
- Converts to medical/layman terminology
- Extracts duration, severity, body parts
"""

import re
import json
from typing import List, Dict, Tuple, Optional, Any
from models.schemas import DetectedSymptom, SymptomSeverity, SymptomAnalysisResult


# ─────────────────────────────────────────────
# SYMPTOM KNOWLEDGE BASE
# ─────────────────────────────────────────────

SYMPTOM_DICTIONARY = {
    # Pain symptoms
    "headache": {"medical": "cephalalgia", "layman": "head pain", "body_part": "head", "base_severity": "mild"},
    "migraine": {"medical": "migraine headache", "layman": "severe one-sided head pain", "body_part": "head", "base_severity": "moderate"},
    "chest pain": {"medical": "thoracic pain / angina", "layman": "pain in chest area", "body_part": "chest", "base_severity": "severe"},
    "stomach pain": {"medical": "abdominal pain", "layman": "belly ache", "body_part": "abdomen", "base_severity": "mild"},
    "back pain": {"medical": "dorsalgia", "layman": "pain in back area", "body_part": "back", "base_severity": "mild"},
    "leg pain": {"medical": "lower extremity pain", "layman": "pain in leg", "body_part": "leg", "base_severity": "mild"},
    "joint pain": {"medical": "arthralgia", "layman": "pain in joints", "body_part": "joints", "base_severity": "mild"},
    "neck pain": {"medical": "cervicalgia", "layman": "pain in neck", "body_part": "neck", "base_severity": "mild"},

    # Respiratory
    "difficulty breathing": {"medical": "dyspnea", "layman": "trouble breathing", "body_part": "lungs", "base_severity": "severe"},
    "shortness of breath": {"medical": "dyspnea", "layman": "can't catch breath", "body_part": "lungs", "base_severity": "severe"},
    "cough": {"medical": "tussis", "layman": "coughing", "body_part": "respiratory", "base_severity": "mild"},
    "wheezing": {"medical": "stridor/wheezing", "layman": "whistling sound when breathing", "body_part": "airways", "base_severity": "moderate"},
    "chest tightness": {"medical": "chest constriction", "layman": "tight feeling in chest", "body_part": "chest", "base_severity": "moderate"},

    # Cardiac
    "palpitations": {"medical": "cardiac palpitations", "layman": "heart beating fast/irregular", "body_part": "heart", "base_severity": "moderate"},
    "fast heartbeat": {"medical": "tachycardia", "layman": "racing heart", "body_part": "heart", "base_severity": "moderate"},

    # Neurological
    "dizziness": {"medical": "vertigo/dizziness", "layman": "feeling of spinning", "body_part": "brain", "base_severity": "moderate"},
    "fainting": {"medical": "syncope", "layman": "passing out", "body_part": "brain", "base_severity": "severe"},
    "seizure": {"medical": "epileptic seizure", "layman": "fit/convulsion", "body_part": "brain", "base_severity": "critical"},
    "numbness": {"medical": "paresthesia/numbness", "layman": "loss of sensation", "body_part": "nervous system", "base_severity": "moderate"},
    "confusion": {"medical": "altered mental status", "layman": "feeling confused/disoriented", "body_part": "brain", "base_severity": "severe"},

    # GI
    "nausea": {"medical": "nausea", "layman": "feeling sick to stomach", "body_part": "GI tract", "base_severity": "mild"},
    "vomiting": {"medical": "emesis", "layman": "throwing up", "body_part": "GI tract", "base_severity": "moderate"},
    "diarrhea": {"medical": "diarrhea", "layman": "loose stools", "body_part": "GI tract", "base_severity": "mild"},
    "constipation": {"medical": "constipation", "layman": "difficulty passing stool", "body_part": "GI tract", "base_severity": "mild"},
    "bloating": {"medical": "abdominal distension", "layman": "swollen/gassy stomach", "body_part": "abdomen", "base_severity": "mild"},

    # General
    "fever": {"medical": "pyrexia", "layman": "high body temperature", "body_part": "systemic", "base_severity": "moderate"},
    "fatigue": {"medical": "fatigue/asthenia", "layman": "extreme tiredness", "body_part": "systemic", "base_severity": "mild"},
    "weakness": {"medical": "generalized weakness", "layman": "feeling weak", "body_part": "systemic", "base_severity": "moderate"},
    "swelling": {"medical": "edema", "layman": "puffiness/swelling", "body_part": "variable", "base_severity": "moderate"},
    "rash": {"medical": "cutaneous eruption/rash", "layman": "skin rash", "body_part": "skin", "base_severity": "mild"},
    "itching": {"medical": "pruritus", "layman": "skin itching", "body_part": "skin", "base_severity": "mild"},
    "bleeding": {"medical": "hemorrhage", "layman": "bleeding", "body_part": "variable", "base_severity": "severe"},

    # Urinary
    "frequent urination": {"medical": "polyuria/urinary frequency", "layman": "urinating too often", "body_part": "urinary", "base_severity": "mild"},
    "painful urination": {"medical": "dysuria", "layman": "burning when urinating", "body_part": "urinary", "base_severity": "moderate"},

    # Vision/Hearing
    "blurred vision": {"medical": "visual disturbance/blurred vision", "layman": "can't see clearly", "body_part": "eyes", "base_severity": "moderate"},
    "hearing loss": {"medical": "hypoacusis", "layman": "difficulty hearing", "body_part": "ears", "base_severity": "moderate"},
}

# Severity modifier words
SEVERITY_MODIFIERS = {
    "critical": ["severe", "extreme", "unbearable", "excruciating", "worst", "crushing", "intense", "sharp shooting"],
    "severe": ["bad", "strong", "significant", "serious", "heavy", "acute", "horrible"],
    "moderate": ["moderate", "quite", "fairly", "persistent", "constant", "ongoing"],
    "mild": ["mild", "slight", "little", "small", "minor", "occasional", "sometimes"]
}

# Duration patterns
DURATION_PATTERNS = [
    (r"(\d+)\s*(hour|hr)s?", "{} hours"),
    (r"(\d+)\s*day[s]?", "{} days"),
    (r"(\d+)\s*week[s]?", "{} weeks"),
    (r"(\d+)\s*month[s]?", "{} months"),
    (r"since\s+(yesterday|morning|last night|last week|last month)", "since {}"),
    (r"for\s+(a while|some time|long time)", "for {}"),
    (r"(just now|suddenly|recently|today)", "{}"),
]

# Disease-symptom mapping
DISEASE_SYMPTOM_MAP = {
    "Myocardial Infarction (Heart Attack)": {
        "symptoms": ["chest pain", "shortness of breath", "arm pain", "sweating", "nausea"],
        "required": ["chest pain"],
        "severity_threshold": "severe",
        "triage": 1
    },
    "Stroke": {
        "symptoms": ["facial drooping", "arm weakness", "speech difficulty", "confusion", "severe headache"],
        "required": ["confusion"],
        "severity_threshold": "severe",
        "triage": 1
    },
    "Pneumonia": {
        "symptoms": ["fever", "cough", "difficulty breathing", "chest pain", "fatigue"],
        "required": ["fever", "cough"],
        "severity_threshold": "moderate",
        "triage": 2
    },
    "Appendicitis": {
        "symptoms": ["stomach pain", "nausea", "vomiting", "fever", "loss of appetite"],
        "required": ["stomach pain"],
        "severity_threshold": "moderate",
        "triage": 2
    },
    "Migraine": {
        "symptoms": ["headache", "nausea", "blurred vision", "light sensitivity"],
        "required": ["headache"],
        "severity_threshold": "moderate",
        "triage": 3
    },
    "Urinary Tract Infection": {
        "symptoms": ["painful urination", "frequent urination", "fever", "back pain"],
        "required": ["painful urination"],
        "severity_threshold": "mild",
        "triage": 4
    },
    "Gastroenteritis": {
        "symptoms": ["nausea", "vomiting", "diarrhea", "stomach pain", "fever"],
        "required": ["vomiting", "diarrhea"],
        "severity_threshold": "mild",
        "triage": 4
    },
    "Common Cold / Flu": {
        "symptoms": ["fever", "cough", "fatigue", "headache", "sore throat"],
        "required": ["fever", "cough"],
        "severity_threshold": "mild",
        "triage": 5
    },
    "Hypertensive Crisis": {
        "symptoms": ["severe headache", "chest pain", "blurred vision", "confusion"],
        "required": ["severe headache"],
        "severity_threshold": "severe",
        "triage": 1
    },
    "Asthma Attack": {
        "symptoms": ["wheezing", "shortness of breath", "chest tightness", "cough"],
        "required": ["wheezing", "shortness of breath"],
        "severity_threshold": "moderate",
        "triage": 2
    },
}

# Follow-up question templates
FOLLOW_UP_QUESTIONS = {
    "duration": "How long have you been experiencing {}?",
    "severity": "On a scale of 1-10, how would you rate the severity of your {}?",
    "onset": "Did your {} start suddenly or gradually?",
    "associated": "Are you experiencing any other symptoms along with {}?",
    "history": "Do you have any existing medical conditions or take any medications?",
    "age": "May I know your age? This helps in better assessment.",
}


class SymptomNLPProcessor:
    """
    NLP processor for symptom detection and medical term conversion
    """

    def __init__(self):
        self.symptom_dict = SYMPTOM_DICTIONARY
        self.disease_map = DISEASE_SYMPTOM_MAP

    def preprocess_text(self, text: str) -> str:
        """Clean and normalize input text"""
        text = text.lower().strip()
        text = re.sub(r'[^\w\s\-]', ' ', text)
        text = re.sub(r'\s+', ' ', text)
        return text

    def detect_symptoms(self, text: str) -> List[DetectedSymptom]:
        """Detect symptoms from natural language text"""
        processed = self.preprocess_text(text)
        detected = []

        for symptom_key, symptom_info in self.symptom_dict.items():
            # Check for symptom keyword or variations
            patterns = [
                symptom_key,
                symptom_key.replace(" ", ""),
                symptom_key.split()[0] if " " in symptom_key else symptom_key
            ]

            for pattern in patterns:
                if pattern in processed:
                    severity = self._detect_severity(processed, symptom_key)
                    duration = self._extract_duration(processed)
                    confidence = self._calculate_confidence(processed, symptom_key)

                    detected.append(DetectedSymptom(
                        raw_text=symptom_key,
                        medical_term=symptom_info["medical"],
                        layman_term=symptom_info["layman"],
                        severity=severity,
                        duration_mentioned=duration,
                        body_part=symptom_info["body_part"],
                        confidence=confidence
                    ))
                    break

        # Also check for partial matches and synonyms
        synonym_detections = self._check_synonyms(processed)
        detected.extend(synonym_detections)

        # Deduplicate
        seen = set()
        unique = []
        for s in detected:
            if s.medical_term not in seen:
                seen.add(s.medical_term)
                unique.append(s)

        return unique

    def _check_synonyms(self, text: str) -> List[DetectedSymptom]:
        """Check for symptom synonyms and colloquial terms"""
        synonyms = {
            "pain in my head": "headache",
            "head is hurting": "headache",
            "head hurts": "headache",
            "can't breathe": "difficulty breathing",
            "hard to breathe": "difficulty breathing",
            "throwing up": "vomiting",
            "puking": "vomiting",
            "feel dizzy": "dizziness",
            "spinning": "dizziness",
            "tired all the time": "fatigue",
            "no energy": "fatigue",
            "heart racing": "palpitations",
            "heart beating fast": "fast heartbeat",
            "tummy ache": "stomach pain",
            "belly pain": "stomach pain",
            "loose motion": "diarrhea",
            "loose stools": "diarrhea",
            "burning urination": "painful urination",
            "burning pee": "painful urination",
            "high temperature": "fever",
            "temperature": "fever",
            "passing out": "fainting",
            "blacked out": "fainting",
            "fit": "seizure",
            "convulsion": "seizure",
        }

        detected = []
        for synonym, canonical in synonyms.items():
            if synonym in text and canonical in self.symptom_dict:
                info = self.symptom_dict[canonical]
                detected.append(DetectedSymptom(
                    raw_text=synonym,
                    medical_term=info["medical"],
                    layman_term=info["layman"],
                    severity=SymptomSeverity(info["base_severity"]),
                    body_part=info["body_part"],
                    confidence=0.85
                ))
        return detected

    def _detect_severity(self, text: str, symptom: str) -> SymptomSeverity:
        """Detect severity from context words"""
        context_window = self._get_context(text, symptom, window=30)

        for severity, keywords in SEVERITY_MODIFIERS.items():
            for keyword in keywords:
                if keyword in context_window:
                    return SymptomSeverity(severity)

        # Check for pain scale numbers
        pain_match = re.search(r'(\d+)\s*(?:out of\s*10|\/10)', context_window)
        if pain_match:
            score = int(pain_match.group(1))
            if score >= 8: return SymptomSeverity.CRITICAL
            if score >= 6: return SymptomSeverity.SEVERE
            if score >= 4: return SymptomSeverity.MODERATE
            return SymptomSeverity.MILD

        # Default to base severity
        if symptom in self.symptom_dict:
            return SymptomSeverity(self.symptom_dict[symptom]["base_severity"])
        return SymptomSeverity.MILD

    def _extract_duration(self, text: str) -> Optional[str]:
        """Extract time duration from text"""
        for pattern, template in DURATION_PATTERNS:
            match = re.search(pattern, text)
            if match:
                if "{}" in template:
                    return template.format(match.group(1))
                else:
                    return match.group(0)
        return None

    def _get_context(self, text: str, keyword: str, window: int = 30) -> str:
        """Get text context around a keyword"""
        idx = text.find(keyword)
        if idx == -1:
            return text
        start = max(0, idx - window)
        end = min(len(text), idx + len(keyword) + window)
        return text[start:end]

    def _calculate_confidence(self, text: str, symptom: str) -> float:
        """Calculate detection confidence score"""
        base_confidence = 0.75
        if symptom in text:
            base_confidence = 0.95
        # Boost if severity modifiers found
        context = self._get_context(text, symptom)
        for severity, keywords in SEVERITY_MODIFIERS.items():
            for kw in keywords:
                if kw in context:
                    base_confidence = min(0.99, base_confidence + 0.05)
                    break
        return round(base_confidence, 2)

    def identify_possible_conditions(self, symptoms: List[DetectedSymptom]) -> List[Dict[str, Any]]:
        """Match symptoms to possible diseases"""
        symptom_layman_terms = [s.layman_term.lower() for s in symptoms]
        symptom_keys = [s.raw_text.lower() for s in symptoms]
        all_symptom_terms = symptom_keys + symptom_layman_terms

        matched_conditions = []

        for disease, info in self.disease_map.items():
            match_count = sum(1 for s in info["symptoms"] if any(s in term for term in all_symptom_terms))
            required_met = all(any(req in term for term in all_symptom_terms) for req in info["required"])

            if required_met and match_count >= 1:
                confidence = min(0.99, match_count / len(info["symptoms"]))
                matched_conditions.append({
                    "condition": disease,
                    "confidence": round(confidence, 2),
                    "matching_symptoms": match_count,
                    "total_symptoms": len(info["symptoms"]),
                    "triage_level": info["triage"]
                })

        return sorted(matched_conditions, key=lambda x: x["confidence"], reverse=True)[:5]

    def generate_follow_up_questions(self, symptoms: List[DetectedSymptom], stage: str) -> List[str]:
        """Generate contextual follow-up questions"""
        questions = []

        if stage == "symptom_collection":
            if symptoms:
                primary_symptom = symptoms[0].layman_term
                questions.append(FOLLOW_UP_QUESTIONS["duration"].format(primary_symptom))
                questions.append(FOLLOW_UP_QUESTIONS["severity"].format(primary_symptom))
                questions.append(FOLLOW_UP_QUESTIONS["associated"].format(primary_symptom))
            else:
                questions.append("Can you describe what you're feeling? Where does it hurt?")

        elif stage == "detail_collection":
            questions.append(FOLLOW_UP_QUESTIONS["history"])
            questions.append(FOLLOW_UP_QUESTIONS["age"])
            questions.append("Are you currently on any medications?")

        elif stage == "confirmation":
            questions.append("Is there anything else I should know about your condition?")
            questions.append("Do you have any allergies we should know about?")

        return questions[:3]

    def check_emergency_keywords(self, text: str) -> bool:
        """Check for emergency indicator keywords.

        Multi-word phrases are substring matches; standalone trigger words
        ("severe", "emergency") must match as whole words only, otherwise
        innocuous text like "the patient is severe but stable" or
        "this is not an emergency" would trip the emergency gate.
        """
        emergency_phrases = [
            "can't breathe", "not breathing", "heart attack", "stroke",
            "unconscious", "not responding", "severe bleeding", "overdose",
            "chest pain", "crushing chest", "arm going numb", "facial drooping",
            "anaphylaxis", "allergic reaction", "help me",
            "passing out", "collapsed", "seizure", "convulsion"
        ]
        text_lower = text.lower()
        for phrase in emergency_phrases:
            if phrase in text_lower:
                return True
        tokens = set(re.findall(r"[a-z']+", text_lower))
        return bool(tokens & {"severe", "emergency"})

    def generate_medical_summary(self, symptoms: List[DetectedSymptom]) -> Tuple[str, str]:
        """Generate medical and layman summaries"""
        if not symptoms:
            return "No specific symptoms detected.", "No specific symptoms were identified."

        medical_terms = [f"{s.medical_term} ({s.severity.value})" for s in symptoms]
        layman_terms = [f"{s.layman_term} ({s.severity.value})" for s in symptoms]

        medical_summary = f"Patient presents with: {', '.join(medical_terms)}."
        layman_summary = f"You seem to be experiencing: {', '.join(layman_terms)}."

        # Add body parts
        body_parts = list(set([s.body_part for s in symptoms if s.body_part]))
        if body_parts:
            medical_summary += f" Areas affected: {', '.join(body_parts)}."
            layman_summary += f" These seem to affect your: {', '.join(body_parts)}."

        return medical_summary, layman_summary

    def analyze(self, text: str) -> SymptomAnalysisResult:
        """Full symptom analysis pipeline"""
        symptoms = self.detect_symptoms(text)
        conditions = self.identify_possible_conditions(symptoms)
        is_emergency = self.check_emergency_keywords(text)

        # Upgrade emergency flag if critical symptoms detected
        if any(s.severity in [SymptomSeverity.CRITICAL, SymptomSeverity.SEVERE] for s in symptoms):
            is_emergency = True

        follow_ups = self.generate_follow_up_questions(symptoms, "symptom_collection")
        medical_summary, layman_summary = self.generate_medical_summary(symptoms)

        return SymptomAnalysisResult(
            original_text=text,
            detected_symptoms=symptoms,
            possible_conditions=conditions,
            requires_emergency=is_emergency,
            follow_up_questions=follow_ups,
            medical_summary=medical_summary,
            layman_summary=layman_summary
        )


# Singleton instance
symptom_processor = SymptomNLPProcessor()
