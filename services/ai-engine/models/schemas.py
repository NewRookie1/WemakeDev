from enum import Enum, IntEnum
from typing import List, Dict, Optional, Any
from pydantic import BaseModel
from datetime import datetime

class SymptomSeverity(str, Enum):
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"
    CRITICAL = "critical"

class TriageLevel(IntEnum):
    CRITICAL = 1
    EMERGENCY = 2
    URGENT = 3
    SEMI_URGENT = 4
    NON_URGENT = 5

class DetectedSymptom(BaseModel):
    raw_text: str
    medical_term: str
    layman_term: str
    severity: SymptomSeverity
    body_part: Optional[str] = None
    duration_mentioned: Optional[str] = None
    confidence: float = 1.0

class SymptomAnalysisResult(BaseModel):
    original_text: str
    detected_symptoms: List[DetectedSymptom]
    possible_conditions: List[Dict[str, Any]]
    requires_emergency: bool
    follow_up_questions: List[str]
    medical_summary: str
    layman_summary: str

class ChatResponse(BaseModel):
    session_id: str
    message: str
    symptom_analysis: Optional[SymptomAnalysisResult] = None
    triage_result: Optional[Dict[str, Any]] = None
    facility_suggestions: Optional[List[Dict[str, Any]]] = None
    ambulance_available: Optional[bool] = None
    requires_ambulance_confirmation: bool = False
    conversation_stage: str = "greeting"

class ConversationSession(BaseModel):
    session_id: str
    current_stage: str = "greeting"
    location: Optional[Dict[str, Any]] = None
    patient_info: Dict[str, Any] = {}
    collected_symptoms: List[DetectedSymptom] = []
    symptom_durations: Dict[str, str] = {}
    ambulance_requested: bool = False
    triage_completed: bool = False
    messages: List[Dict[str, Any]] = []

class TriageResult(BaseModel):
    triage_level: TriageLevel
    triage_description: str
    confidence_score: float
    recommended_action: str
    time_to_treatment: str
    is_emergency: bool
    suspected_conditions: List[Dict[str, Any]]
    gnn_score: float
    ann_score: float
    dt_score: float
    ensemble_score: float
    immediate_actions: List[str]
    do_not_do: List[str]

class FacilityType(str, Enum):
    HOSPITAL = "hospital"
    CLINIC = "clinic"
    LAB = "lab"

class FacilityResponse(BaseModel):
    facility_id: str
    facility_name: str
    facility_type: FacilityType
    address: Optional[str]
    lat: float
    lng: float
    distance_km: float
    phone: Optional[str]
    available_beds: Optional[Dict[str, int]]
    available_ambulances: int
    specializations: List[str]
    is_emergency: bool
    rating: Optional[float]
    wait_time_mins: Optional[int]
    triage_compatibility: List[int]

class AmbulanceStatus(str, Enum):
    AVAILABLE = "available"
    DISPATCHED = "dispatched"
    ON_SITE = "on_site"
    EN_ROUTE_TO_HOSPITAL = "en_route_to_hospital"
    COMPLETED = "completed"

class AmbulanceDispatch(BaseModel):
    dispatch_id: str
    ambulance_id: str
    hospital_name: str
    driver_name: str
    driver_contact: str
    estimated_arrival_mins: int
    status: AmbulanceStatus
    tracking_url: str
    estimated_cost: float = 0.0
