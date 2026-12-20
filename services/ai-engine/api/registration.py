from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any

from database.engine import get_db
from services.facility_service import facility_service

router = APIRouter(tags=["registration"])

@router.post("/facility")
async def register_facility(
    data: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Onboard a new medical facility.
    """
    try:
        facility_id = await facility_service.register_facility(db, data)
        return {"facility_id": facility_id, "status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
