"""
Async CRUD operations for all database models.
All functions accept an AsyncSession and return plain ORM objects or None.
"""

import uuid
import math
from typing import Any, Dict, List, Optional
from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from .models import Facility, Ambulance, Session, ChatMessage, Allocation, User


# ═══════════════════════════════════════════════════════════
# HELPERS
# ═══════════════════════════════════════════════════════════

def _haversine(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Distance in km between two coordinates."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ═══════════════════════════════════════════════════════════
# USERS
# ═══════════════════════════════════════════════════════════

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(
    db: AsyncSession,
    email: str,
    hashed_password: str,
    full_name: Optional[str] = None,
) -> User:
    user = User(
        id=str(uuid.uuid4()),
        email=email,
        hashed_password=hashed_password,
        full_name=full_name,
    )
    db.add(user)
    await db.flush()
    return user


async def update_refresh_token(
    db: AsyncSession, user_id: str, token_hash: Optional[str]
) -> None:
    await db.execute(
        update(User)
        .where(User.id == user_id)
        .values(refresh_token_hash=token_hash)
    )


# ═══════════════════════════════════════════════════════════
# FACILITIES
# ═══════════════════════════════════════════════════════════

async def get_all_facilities(db: AsyncSession) -> List[Facility]:
    result = await db.execute(select(Facility).where(Facility.is_active == True))
    return list(result.scalars().all())


async def get_facility_by_id(db: AsyncSession, facility_id: str) -> Optional[Facility]:
    result = await db.execute(
        select(Facility).where(Facility.facility_id == facility_id)
    )
    return result.scalar_one_or_none()


async def search_facilities_nearby(
    db: AsyncSession,
    user_lat: float,
    user_lng: float,
    triage_level: int,
    radius_km: float = 20.0,
    facility_type: Optional[str] = None,
    max_results: int = 5,
) -> List[Dict[str, Any]]:
    # ─── Scalability Fix: Bounding Box Filter ───────────────────
    # 1 degree lat ~ 111 km. 1 degree lng ~ 111 km * cos(lat)
    lat_delta = radius_km / 111.0
    lng_delta = radius_km / (111.0 * math.cos(math.radians(user_lat)))
    
    stmt = (
        select(Facility)
        .where(Facility.is_active == True)
        .where(Facility.lat.between(user_lat - lat_delta, user_lat + lat_delta))
        .where(Facility.lng.between(user_lng - lng_delta, user_lng + lng_delta))
    )
    if facility_type:
        stmt = stmt.where(Facility.facility_type == facility_type)
        
    result = await db.execute(stmt)
    facilities = result.scalars().all()

    enriched = []
    for f in facilities:
        dist = _haversine(user_lat, user_lng, f.lat, f.lng)
        if dist > radius_km:
            continue
        compat = f.triage_compatibility or [1, 2, 3, 4, 5]
        if triage_level not in compat:
            continue
        enriched.append({"facility": f, "distance_km": round(dist, 2)})

    enriched.sort(key=lambda x: (
        0 if (triage_level <= 3 and x["facility"].is_emergency) else 1,
        x["distance_km"],
    ))
    return enriched[:max_results]


async def create_facility(db: AsyncSession, data: Dict[str, Any]) -> Facility:
    facility = Facility(**data)
    db.add(facility)
    await db.flush()
    return facility


async def update_facility_beds(
    db: AsyncSession, facility_id: str, beds: Dict[str, int]
) -> None:
    await db.execute(
        update(Facility)
        .where(Facility.facility_id == facility_id)
        .values(available_beds=beds)
    )


# ═══════════════════════════════════════════════════════════
# AMBULANCES
# ═══════════════════════════════════════════════════════════

async def get_available_ambulances(db: AsyncSession) -> List[Ambulance]:
    result = await db.execute(
        select(Ambulance).where(Ambulance.status == "available")
    )
    return list(result.scalars().all())


async def find_nearest_ambulance(
    db: AsyncSession, user_lat: float, user_lng: float, radius_km: float = 50.0
) -> Optional[Ambulance]:
    lat_delta = radius_km / 111.0
    lng_delta = radius_km / (111.0 * math.cos(math.radians(user_lat)))
    
    stmt = (
        select(Ambulance)
        .where(Ambulance.status == "available")
        .where(Ambulance.lat.between(user_lat - lat_delta, user_lat + lat_delta))
        .where(Ambulance.lng.between(user_lng - lng_delta, user_lng + lng_delta))
    )
    result = await db.execute(stmt)
    available = result.scalars().all()
    
    if not available:
        return None
    return min(available, key=lambda a: _haversine(user_lat, user_lng, a.lat, a.lng))


async def update_ambulance_status(
    db: AsyncSession, ambulance_id: str, status: str
) -> None:
    await db.execute(
        update(Ambulance)
        .where(Ambulance.ambulance_id == ambulance_id)
        .values(status=status)
    )


async def reset_ambulance_status(
    db: AsyncSession, ambulance_id: str, status: str = "available"
) -> None:
    """Explicit status reset for an ambulance (e.g. back to available
    after its dispatch is resolved)."""
    await update_ambulance_status(db, ambulance_id, status)


# ═══════════════════════════════════════════════════════════
# SESSIONS
# ═══════════════════════════════════════════════════════════

async def get_session(db: AsyncSession, session_id: str) -> Optional[Session]:
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.messages))
        .where(Session.session_id == session_id)
    )
    return result.scalar_one_or_none()


async def create_session(
    db: AsyncSession, session_id: str, location: Optional[Dict] = None
) -> Session:
    sess = Session(
        id=str(uuid.uuid4()),
        session_id=session_id,
        location=location,
        collected_symptoms=[],
        symptom_durations={},
        patient_info={},
    )
    db.add(sess)
    await db.flush()
    return sess


async def update_session(
    db: AsyncSession, session_id: str, **kwargs
) -> None:
    await db.execute(
        update(Session).where(Session.session_id == session_id).values(**kwargs)
    )


# ═══════════════════════════════════════════════════════════
# CHAT MESSAGES
# ═══════════════════════════════════════════════════════════

async def add_message(
    db: AsyncSession, session_id: str, role: str, content: str
) -> ChatMessage:
    msg = ChatMessage(
        id=str(uuid.uuid4()),
        session_id=session_id,
        role=role,
        content=content,
    )
    db.add(msg)
    await db.flush()
    return msg


async def get_messages(db: AsyncSession, session_id: str) -> List[ChatMessage]:
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
    )
    return list(result.scalars().all())


# ═══════════════════════════════════════════════════════════
# ALLOCATIONS
# ═══════════════════════════════════════════════════════════

async def upsert_allocation(
    db: AsyncSession, session_id: str, **kwargs
) -> Allocation:
    result = await db.execute(
        select(Allocation).where(Allocation.session_id == session_id)
    )
    existing = result.scalar_one_or_none()
    if existing:
        for k, v in kwargs.items():
            setattr(existing, k, v)
        await db.flush()
        return existing
    alloc = Allocation(
        id=str(uuid.uuid4()),
        session_id=session_id,
        **kwargs,
    )
    db.add(alloc)
    await db.flush()
    return alloc


async def get_allocation(db: AsyncSession, session_id: str) -> Optional[Allocation]:
    result = await db.execute(
        select(Allocation).where(Allocation.session_id == session_id)
    )
    return result.scalar_one_or_none()


async def get_allocations_by_session(db: AsyncSession, session_id: str) -> List[Allocation]:
    """Get all allocations for a session (for appointment history)"""
    result = await db.execute(
        select(Allocation).where(Allocation.session_id == session_id).order_by(Allocation.created_at.desc())
    )
    return list(result.scalars().all())
