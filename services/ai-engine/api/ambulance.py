from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any

from database.engine import get_db
from models.schemas import AmbulanceDispatch
from services.facility_service import ambulance_service
from app.config import settings

router = APIRouter(tags=["ambulance"])

@router.post("/dispatch", response_model=AmbulanceDispatch)
async def dispatch_ambulance(
    lat: float = Body(...),
    lng: float = Body(...),
    triage_level: int = Body(...),
    condition: str = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Dispatch an ambulance to a specific location.
    """
    try:
        user_location = {"lat": lat, "lng": lng}
        dispatch = await ambulance_service.dispatch_ambulance(
            db, user_location, triage_level, condition,
            rate_per_km=settings.ambulance_rate_per_km
        )
        if not dispatch:
            raise HTTPException(status_code=404, detail="No ambulances available.")
        return dispatch
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/availability")
async def check_availability(
    lat: float = Body(...),
    lng: float = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Check for available ambulances near a location.
    """
    try:
        location = {"lat": lat, "lng": lng}
        return await ambulance_service.check_ambulance_availability(db, location)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
