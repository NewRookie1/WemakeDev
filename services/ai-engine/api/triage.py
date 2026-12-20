from fastapi import APIRouter, Depends, HTTPException, Body
from typing import List, Dict, Optional, Any
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

from ml.triage_engine import triage_engine
from services.symptom_nlp import symptom_processor
from models.schemas import TriageResult, SymptomAnalysisResult

router = APIRouter(tags=["triage"])

class TriageRequest(BaseModel):
    symptoms: List[str]
    symptom_severities: Dict[str, str] = {}
    symptom_durations: Dict[str, str] = {}
    full_text: str = ""
    patient_age: Optional[int] = None
    medical_history: Optional[List[str]] = None

@router.post("/analyze", response_model=SymptomAnalysisResult)
async def analyze_symptoms(text: str = Body(..., embed=True)):
    """
    Perform NLP analysis on raw symptom text.
    """
    try:
        return symptom_processor.analyze(text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict", response_model=TriageResult)
async def predict_triage(request: TriageRequest):
    """
    Predict triage level based on structured symptom data.
    CPU-bound ensemble (GNN+ANN+DT over ~4.6k ICD patterns) runs in a
    threadpool so the async event loop is not blocked.
    """
    try:
        return await run_in_threadpool(
            triage_engine.predict,
            symptoms=request.symptoms,
            symptom_severities=request.symptom_severities,
            symptom_durations=request.symptom_durations,
            full_text=request.full_text,
            patient_age=request.patient_age,
            medical_history=request.medical_history,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
