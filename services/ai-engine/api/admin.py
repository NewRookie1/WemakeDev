from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from pydantic import BaseModel
import httpx
import logging

from database.engine import get_db
from services.facility_service import facility_service
from app.config import settings
from auth.dependencies import get_current_admin_user
from database.models import User

router = APIRouter(tags=["admin"])
logger = logging.getLogger(__name__)


class StaffPasswordUpdate(BaseModel):
    user_id: str
    new_password: str


class AmbulanceRateUpdate(BaseModel):
    rate_per_km: float


@router.get("/facilities")
async def list_all_facilities(
    current_admin: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List all registered facilities for global administration. Requires admin JWT."""
    return await facility_service.get_all_facilities(db)


@router.delete("/facilities/{facility_id}")
async def remove_facility(
    facility_id: str,
    current_admin: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft-delete a facility from the Swasthara platform. Requires admin JWT."""
    from sqlalchemy import update
    from database.models import Facility

    result = await db.execute(
        update(Facility)
        .where(Facility.facility_id == facility_id)
        .values(is_active=False)
    )
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Facility not found")
    await db.commit()
    return {"message": "Facility removed successfully"}


@router.post("/facilities/{facility_id}/staff/password")
async def update_staff_password(
    facility_id: str,
    update: StaffPasswordUpdate,
    current_admin: User = Depends(get_current_admin_user),
):
    """
    Globally reset a staff member's password at a specific facility.
    Proxies the request to the facility's terminal API. Requires admin JWT.
    """
    url = f"{settings.internal_backend_base_url.rstrip('/')}/api/users/reset-password"
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            response = await client.post(
                url,
                json={"userId": update.user_id, "password": update.new_password, "facilityId": facility_id},
                headers={"Authorization": f"Bearer {settings.swasthara_api_secret}"},
            )
            if response.status_code != 200:
                logger.error(f"Failed to reset password at facility {facility_id}: {response.text}")
                raise HTTPException(
                    status_code=response.status_code,
                    detail="Failed to update password at facility",
                )
            return {"message": "Staff password updated successfully"}
        except HTTPException:
            raise
        except Exception as e:
            logger.exception("Error proxying password reset")
            raise HTTPException(status_code=502, detail=f"Could not reach facility terminal: {e}")


@router.post("/ambulance/rates")
async def set_ambulance_rates(
    update: AmbulanceRateUpdate,
    current_admin: User = Depends(get_current_admin_user),
):
    """Set global ambulance fare rates. Requires admin JWT."""
    if update.rate_per_km <= 0:
        raise HTTPException(status_code=422, detail="rate_per_km must be a positive number")
    settings.ambulance_rate_per_km = update.rate_per_km
    logger.info(f"[Admin] Ambulance rate set to {update.rate_per_km} per km by {current_admin.email}")
    return {"message": f"Global ambulance rate set to {update.rate_per_km} per km"}

