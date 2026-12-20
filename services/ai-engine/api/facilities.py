from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from database.engine import get_db
from models.schemas import FacilityResponse
from services.facility_service import facility_service

router = APIRouter(tags=["facilities"])

@router.get("/nearby", response_model=List[FacilityResponse])
async def search_nearby_facilities(
    lat: float = Query(...),
    lng: float = Query(...),
    triage_level: int = Query(5),
    radius_km: float = Query(20.0),
    facility_type: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Search for medical facilities near a specific location.
    """
    try:
        user_location = {"lat": lat, "lng": lng}
        return await facility_service.search_nearby(
            db, user_location, triage_level, radius_km, facility_type
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/all", response_model=List[dict])
async def list_all_facilities(db: AsyncSession = Depends(get_db)):
    """
    List all registered facilities.
    """
    try:
        return await facility_service.get_all_facilities(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
