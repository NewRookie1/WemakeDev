"""
SQLAlchemy ORM Models — all database tables.

Tables:
  users          — registered API users (for JWT auth)
  facilities     — hospitals, clinics, labs (was MOCK_FACILITIES_DB)
  ambulances     — ambulance fleet (was MOCK_AMBULANCES)
  sessions       — patient chat sessions (was _sessions dict)
  chat_messages  — individual messages per session
  allocations    — bed / appointment allocation records (was _pending_allocations)
"""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean, DateTime, Float, ForeignKey, Integer,
    String, Text, JSON, UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from .engine import Base


# ─── Helper ───────────────────────────────────────────────────────────────────
def _uuid() -> str:
    return str(uuid.uuid4())


# ─── Users ────────────────────────────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    refresh_token_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    __table_args__ = (UniqueConstraint("email", name="uq_users_email"),)


# ─── Facilities ───────────────────────────────────────────────────────────────
class Facility(Base):
    __tablename__ = "facilities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    facility_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    facility_name: Mapped[str] = mapped_column(String(255), nullable=False)
    facility_type: Mapped[str] = mapped_column(String(32), nullable=False)  # hospital|clinic|lab
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    # Location stored as plain floats; PostGIS not required for free-tier usage
    lat: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    lng: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)

    # Bed availability (stored as JSON: {"icu": 5, "emergency": 12, "normal": 45})
    available_beds: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    available_ambulances: Mapped[int] = mapped_column(Integer, default=0)
    specializations: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)
    is_emergency: Mapped[bool] = mapped_column(Boolean, default=False)
    is_24_7: Mapped[bool] = mapped_column(Boolean, default=False)
    rating: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    wait_time_mins: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    triage_compatibility: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)
    total_doctors: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


# ─── Ambulances ───────────────────────────────────────────────────────────────
class Ambulance(Base):
    __tablename__ = "ambulances"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    ambulance_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    hospital_id: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="available")
    driver_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    driver_contact: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    lat: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    lng: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


# ─── Sessions ─────────────────────────────────────────────────────────────────
class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    session_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    current_stage: Mapped[str] = mapped_column(String(64), default="greeting")
    location: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    patient_info: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    collected_symptoms: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    symptom_durations: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True, default=dict)
    ambulance_requested: Mapped[bool] = mapped_column(Boolean, default=False)
    triage_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    messages: Mapped[list["ChatMessage"]] = relationship(
        "ChatMessage", back_populates="session", lazy="selectin",
        order_by="ChatMessage.created_at"
    )


# ─── Chat Messages ────────────────────────────────────────────────────────────
class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("sessions.session_id", ondelete="CASCADE"), nullable=False, index=True
    )
    role: Mapped[str] = mapped_column(String(16), nullable=False)   # "user" | "assistant"
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    session: Mapped["Session"] = relationship("Session", back_populates="messages")


# ─── Allocations ──────────────────────────────────────────────────────────────
class Allocation(Base):
    __tablename__ = "allocations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    session_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    reference_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    facility_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    facility_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    facility_address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    facility_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    facility_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    facility_lng: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    distance_km: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="pending")
    bed_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    appointment_dt: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
