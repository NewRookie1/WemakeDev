"""
Facility Search & Ambulance Dispatch Service
— Production version backed by Neon (PostgreSQL) via SQLAlchemy async.
"""

import math
import time
import uuid
import secrets
from typing import List, Dict, Optional, Any, Tuple
from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession
import httpx
import logging

from database import crud
from database.models import Facility as FacilityModel, Ambulance as AmbulanceModel
from app.config import settings

logger = logging.getLogger(__name__)

from models.schemas import FacilityResponse, FacilityType, AmbulanceDispatch, AmbulanceStatus


def haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance between two coordinates in km."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _to_facility_response(facility: FacilityModel, distance_km: float) -> FacilityResponse:
    return FacilityResponse(
        facility_id=facility.facility_id,
        facility_name=facility.facility_name,
        facility_type=FacilityType(facility.facility_type),
        address=facility.address,
        lat=facility.lat,
        lng=facility.lng,
        distance_km=distance_km,
        phone=facility.phone,
        available_beds=facility.available_beds,
        available_ambulances=facility.available_ambulances or 0,
        specializations=facility.specializations or [],
        is_emergency=facility.is_emergency,
        rating=facility.rating,
        wait_time_mins=facility.wait_time_mins,
        triage_compatibility=facility.triage_compatibility or [],
    )


class FacilitySearchService:
    """Search and filter facilities based on triage level, location, and availability."""

    # Tiny in-memory TTL cache for nearby lookups (~60s). Keyed by rounded
    # coords + filters; avoids a DB round-trip on repeat polls from the map UI.
    _nearby_cache: Dict[Tuple, Tuple[float, List]] = {}
    _nearby_ttl_s: float = 60.0

    async def search_nearby(
        self,
        db: AsyncSession,
        user_location: Dict[str, float],
        triage_level: int,
        radius_km: float = 20.0,
        facility_type: Optional[str] = None,
        max_results: int = 5,
    ) -> List[FacilityResponse]:
        user_lat = user_location.get("lat", 19.0760)
        user_lng = user_location.get("lng", 72.8777)

        cache_key = (
            round(user_lat, 3), round(user_lng, 3),
            triage_level, round(radius_km, 1),
            facility_type, max_results,
        )
        now = time.monotonic()
        hit = self._nearby_cache.get(cache_key)
        if hit is not None:
            ts, cached = hit
            if now - ts < self._nearby_ttl_s:
                return list(cached)

        enriched = await crud.search_facilities_nearby(
            db,
            user_lat=user_lat,
            user_lng=user_lng,
            triage_level=triage_level,
            radius_km=radius_km,
            facility_type=facility_type,
            max_results=max_results,
        )
        results = [
            _to_facility_response(item["facility"], item["distance_km"])
            for item in enriched
        ]
        self._nearby_cache[cache_key] = (now, results)
        return results

    async def get_emergency_facilities(
        self, db: AsyncSession, user_location: Dict[str, float]
    ) -> List[FacilityResponse]:
        return await self.search_nearby(
            db, user_location, triage_level=1, radius_km=50
        )

    async def register_facility(
        self, db: AsyncSession, facility_data: Dict[str, Any]
    ) -> str:
        facility_id = f"{facility_data['facility_type']}_{uuid.uuid4().hex[:8]}"
        data = {
            "id": str(uuid.uuid4()),
            "facility_id": facility_id,
            "facility_name": facility_data.get("facility_name"),
            "facility_type": facility_data.get("facility_type"),
            "address": f"{facility_data.get('address')}, {facility_data.get('city', '')}".strip(", "),
            "phone": facility_data.get("phone"),
            "lat": facility_data.get("location", {}).get("lat", 0.0),
            "lng": facility_data.get("location", {}).get("lng", 0.0),
            "available_beds": {
                "icu": facility_data.get("total_icu_beds", 0),
                "emergency": facility_data.get("total_emergency_beds", 0),
                "normal": facility_data.get("total_normal_beds", 0),
            },
            "available_ambulances": facility_data.get("available_ambulances", 0),
            "specializations": facility_data.get("specialized_departments", []),
            "is_emergency": facility_data.get("emergency_services", False),
            "is_24_7": facility_data.get("is_24_7", False),
            "rating": 4.0,
            "wait_time_mins": 20,
            "triage_compatibility": (
                [1, 2, 3, 4, 5] if facility_data.get("emergency_services") else [3, 4, 5]
            ),
            "total_doctors": facility_data.get("total_doctors", 0),
        }
        await crud.create_facility(db, data)
        await db.commit()
        
        # ─── SYNC WITH NEXT.JS APP ──────────────────────────────────
        backend_base = settings.get_backend_base_url()
        if backend_base:
            try:
                # Generate a one-time admin login for the hospital terminal.
                # Production: random per facility (never a shared hard-coded password).
                admin_email = f"admin@{facility_id.split('_')[-1]}.swasthara.com".lower()
                admin_password = secrets.token_urlsafe(16)

                url = f"{backend_base}/api/swasthara/sync-facility"
                headers = {
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {settings.swasthara_api_secret}"
                }
                payload = {
                    "facilityId": facility_id,
                    "facilityName": facility_data.get("facility_name", "Unknown Facility"),
                    "adminEmail": admin_email,
                    "adminPassword": admin_password
                }
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.post(url, json=payload, headers=headers)
                    if resp.status_code == 200:
                        logger.info(f"Successfully synced facility {facility_id} with Next.js Dashboard. Email: {admin_email}")
                        logger.info(f"One-time admin password for {admin_email}: {admin_password} — hand it to the facility, then reset it")
                    else:
                        logger.error(f"Failed to sync facility {facility_id}: {resp.text}")
            except Exception as e:
                logger.error(f"Exception syncing facility {facility_id}: {e}")
        # ────────────────────────────────────────────────────────────

        return facility_id

    async def get_all_facilities(self, db: AsyncSession) -> List[Dict]:
        facilities = await crud.get_all_facilities(db)
        return [
            {
                "facility_id": f.facility_id,
                "facility_name": f.facility_name,
                "facility_type": f.facility_type,
                "address": f.address,
                "phone": f.phone,
                "location": {"lat": f.lat, "lng": f.lng},
                "available_beds": f.available_beds,
                "available_ambulances": f.available_ambulances,
                "specializations": f.specializations,
                "is_emergency": f.is_emergency,
                "rating": f.rating,
                "wait_time_mins": f.wait_time_mins,
                "triage_compatibility": f.triage_compatibility,
                "is_24_7": f.is_24_7,
                "total_doctors": f.total_doctors,
            }
            for f in facilities
        ]


class AmbulanceService:
    """Ambulance dispatch and tracking service — DB-backed."""

    # In-memory store for active dispatches (persisted to DB on dispatch)
    _active_dispatches: Dict[str, AmbulanceDispatch] = {}

    async def find_nearest_ambulance(
        self, db: AsyncSession, user_location: Dict[str, float]
    ) -> Optional[AmbulanceModel]:
        user_lat = user_location.get("lat", 19.0760)
        user_lng = user_location.get("lng", 72.8777)
        return await crud.find_nearest_ambulance(db, user_lat, user_lng)

    async def dispatch_ambulance(
        self,
        db: AsyncSession,
        user_location: Dict[str, float],
        triage_level: int,
        patient_condition: str,
        rate_per_km: float = 50.0,
    ) -> Optional[AmbulanceDispatch]:
        ambulance = await self.find_nearest_ambulance(db, user_location)
        if not ambulance:
            return None

        facility_service = FacilitySearchService()
        hospitals = await facility_service.get_emergency_facilities(db, user_location)
        hospital_name = hospitals[0].facility_name if hospitals else "Nearest Emergency Hospital"

        dist = haversine_distance(
            user_location.get("lat", 19.0760), user_location.get("lng", 72.8777),
            ambulance.lat, ambulance.lng,
        )
        eta_mins = max(5, int(dist * 4))

        dispatch_id = f"DISP_{uuid.uuid4().hex[:8].upper()}"

        dispatch = AmbulanceDispatch(
            dispatch_id=dispatch_id,
            ambulance_id=ambulance.ambulance_id,
            hospital_name=hospital_name,
            driver_name=ambulance.driver_name,
            driver_contact=ambulance.driver_contact,
            estimated_arrival_mins=eta_mins,
            status=AmbulanceStatus.DISPATCHED,
            tracking_url=f"https://www.google.com/maps?q={ambulance.lat},{ambulance.lng}",
            estimated_cost=round(dist * rate_per_km, 2),
        )

        # Mark ambulance as dispatched in DB
        await crud.reset_ambulance_status(db, ambulance.ambulance_id, "dispatched")
        await db.commit()

        self._active_dispatches[dispatch_id] = dispatch
        return dispatch

    async def check_ambulance_availability(
        self, db: AsyncSession, location: Dict[str, float]
    ) -> Dict[str, Any]:
        available_count = len(await crud.get_available_ambulances(db))
        nearest = await self.find_nearest_ambulance(db, location)

        # Availability must match the 50 km reach: an ambulance elsewhere
        # (outside find_nearest_ambulance's search radius) cannot serve this
        # location, so the answer must not say "available" while the nearest
        # is None (ETA None).
        available = nearest is not None

        eta = None
        if nearest:
            dist = haversine_distance(
                location.get("lat", 19.0760), location.get("lng", 72.8777),
                nearest.lat, nearest.lng,
            )
            eta = max(5, int(dist * 4))

        return {
            "available": available,
            "available_count": available_count,
            "estimated_eta_mins": eta,
            "nearest_ambulance_id": nearest.ambulance_id if nearest else None,
        }


# Singletons (stateless — DB session injected per call)
facility_service = FacilitySearchService()
ambulance_service = AmbulanceService()
