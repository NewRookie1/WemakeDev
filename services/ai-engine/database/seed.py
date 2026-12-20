"""
Seed script — DEV/DEMO sample data for local development.
Run once after `alembic upgrade head`:
    python database/seed.py
Idempotent: facilities/ambulances are keyed by facility_id/ambulance_id and
skipped when they already exist.

Coordinates are approximate city locations for the demo facilities so the
chatbot nearby-search, triage matching and ambulance features return
realistic results around the app's default location (Mumbai).
"""

import asyncio
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import AsyncSession
from database.engine import AsyncSessionLocal
from database.models import Facility, Ambulance

SEED_FACILITIES = [
    {
        "facility_id": "HOSP-001",
        "facility_name": "Apollo Multi-Speciality Hospital",
        "facility_type": "hospital",
        "address": "Plot No. 1, Defence Colony, Marital Road, Mumbai 400024",
        "phone": "022-2436-1234",
        "lat": 19.1197, "lng": 72.8744,
        "available_beds": {"icu": 4, "emergency": 7, "normal": 23},
        "available_ambulances": 2,
        "specializations": ["Cardiology", "Neurology", "Orthopaedics", "General Surgery", "Pediatrics"],
        "is_emergency": True, "is_24_7": True,
        "rating": 4.6, "wait_time_mins": 15,
        "triage_compatibility": [1, 2, 3, 4, 5],
        "total_doctors": 42,
    },
    {
        "facility_id": "FAC-HOSP-001",
        "facility_name": "Swasthara General Hospital",
        "facility_type": "hospital",
        "address": "Pune, Maharashtra",
        "phone": "020-4123-4567",
        "lat": 18.5204, "lng": 73.8567,
        "available_beds": {"icu": 3, "emergency": 5, "normal": 18},
        "available_ambulances": 1,
        "specializations": ["General Medicine", "General Surgery", "Pediatrics", "Obstetrics & Gynaecology"],
        "is_emergency": True, "is_24_7": True,
        "rating": 4.3, "wait_time_mins": 12,
        "triage_compatibility": [1, 2, 3, 4, 5],
        "total_doctors": 18,
    },
    {
        "facility_id": "HOSP-002",
        "facility_name": "Fortis Escorts Heart Institute",
        "facility_type": "hospital",
        "address": "Okhla Road, Sukhdev Vihar, New Delhi 110025",
        "phone": "011-2682-5678",
        "lat": 28.5365, "lng": 77.2703,
        "available_beds": {"icu": 6, "emergency": 4, "normal": 31},
        "available_ambulances": 3,
        "specializations": ["Cardiothoracic Surgery", "Pulmonology", "Urology", "ENT"],
        "is_emergency": True, "is_24_7": True,
        "rating": 4.5, "wait_time_mins": 20,
        "triage_compatibility": [1, 2, 3, 4, 5],
        "total_doctors": 35,
    },
    {
        "facility_id": "HOSP-003",
        "facility_name": "Narayana Health City",
        "facility_type": "hospital",
        "address": "258/A Bommasandra Industrial Area, Bengaluru 560099",
        "phone": "080-7122-2222",
        "lat": 12.8255, "lng": 77.6830,
        "available_beds": {"icu": 8, "emergency": 9, "normal": 44},
        "available_ambulances": 4,
        "specializations": ["Cardiac Surgery", "Nephrology", "Oncology", "Gastroenterology"],
        "is_emergency": True, "is_24_7": True,
        "rating": 4.4, "wait_time_mins": 18,
        "triage_compatibility": [1, 2, 3, 4, 5],
        "total_doctors": 51,
    },
    {
        "facility_id": "HOSP-004",
        "facility_name": "Manipal Hospital",
        "facility_type": "hospital",
        "address": "SPA Road, Secunderabad, Hyderabad 500003",
        "phone": "040-4949-1234",
        "lat": 17.4399, "lng": 78.4983,
        "available_beds": {"icu": 5, "emergency": 6, "normal": 27},
        "available_ambulances": 2,
        "specializations": ["Neurosurgery", "Rheumatology", "Paediatric Surgery"],
        "is_emergency": True, "is_24_7": True,
        "rating": 4.5, "wait_time_mins": 16,
        "triage_compatibility": [1, 2, 3, 4, 5],
        "total_doctors": 29,
    },
    {
        "facility_id": "CLIN-001",
        "facility_name": "GreenCross Clinic",
        "facility_type": "clinic",
        "address": "2nd Floor, Sunrise Chambers, Bandra West, Mumbai 400050",
        "phone": "022-4890-6001",
        "lat": 19.0596, "lng": 72.8295,
        "available_beds": {},
        "available_ambulances": 0,
        "specializations": ["General Medicine", "Dermatology"],
        "is_emergency": False, "is_24_7": False,
        "rating": 4.2, "wait_time_mins": 10,
        "triage_compatibility": [3, 4, 5],
        "total_doctors": 2,
    },
    {
        "facility_id": "FAC-CLINIC-001",
        "facility_name": "Swasthara Family Clinic",
        "facility_type": "clinic",
        "address": "Bandra West, Mumbai 400050",
        "phone": "022-4890-6002",
        "lat": 19.0645, "lng": 72.8340,
        "available_beds": {},
        "available_ambulances": 0,
        "specializations": ["General Medicine", "Pediatrics"],
        "is_emergency": False, "is_24_7": False,
        "rating": 4.1, "wait_time_mins": 8,
        "triage_compatibility": [3, 4, 5],
        "total_doctors": 1,
    },
    {
        "facility_id": "LAB-001",
        "facility_name": "CityCare Diagnostics Lab",
        "facility_type": "lab",
        "address": "Shop 4, Crystal Plaza, Andheri West, Mumbai 400053",
        "phone": "022-4890-7001",
        "lat": 19.1340, "lng": 72.8260,
        "available_beds": {},
        "available_ambulances": 0,
        "specializations": ["Pathology", "Radiology", "Biochemistry"],
        "is_emergency": False, "is_24_7": False,
        "rating": 4.4, "wait_time_mins": 5,
        "triage_compatibility": [4, 5],
        "total_doctors": 3,
    },
    {
        "facility_id": "FAC-LAB-001",
        "facility_name": "Swasthara Diagnostic Lab",
        "facility_type": "lab",
        "address": "Andheri West, Mumbai 400053",
        "phone": "022-4890-7002",
        "lat": 19.1200, "lng": 72.8450,
        "available_beds": {},
        "available_ambulances": 0,
        "specializations": ["Pathology", "Haematology"],
        "is_emergency": False, "is_24_7": False,
        "rating": 4.3, "wait_time_mins": 6,
        "triage_compatibility": [4, 5],
        "total_doctors": 2,
    },
]

SEED_AMBULANCES = [
    {"ambulance_id": "AMB-001", "hospital_id": "HOSP-001", "status": "available", "driver_name": "Ramesh Pawar", "driver_contact": "98220-51001", "lat": 19.1180, "lng": 72.8720},
    {"ambulance_id": "AMB-002", "hospital_id": "HOSP-001", "status": "available", "driver_name": "Imran Shaikh", "driver_contact": "98220-51002", "lat": 19.1230, "lng": 72.8780},
    {"ambulance_id": "AMB-003", "hospital_id": "FAC-HOSP-001", "status": "available", "driver_name": "Vijay Mane", "driver_contact": "98220-51003", "lat": 18.5220, "lng": 73.8540},
    {"ambulance_id": "AMB-004", "hospital_id": "HOSP-002", "status": "available", "driver_name": "Suraj Singh", "driver_contact": "98220-51004", "lat": 28.5380, "lng": 77.2680},
    {"ambulance_id": "AMB-005", "hospital_id": "HOSP-003", "status": "available", "driver_name": "Arun Kumar", "driver_contact": "98220-51005", "lat": 12.8270, "lng": 77.6800},
    {"ambulance_id": "AMB-006", "hospital_id": "HOSP-004", "status": "en_route", "driver_name": "Kiran Reddy", "driver_contact": "98220-51006", "lat": 17.4350, "lng": 78.5000},
]


async def seed():
    import uuid
    # Repo ships no Alembic migration scripts, so create tables if missing
    # (checkfirst=True default makes this idempotent).
    from database.engine import get_async_engine
    from database.models import Base
    async with get_async_engine().begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("  [ok] Tables ensured")

    session_factory = AsyncSessionLocal()
    async with session_factory() as db:
        # Seed facilities
        for data in SEED_FACILITIES:
            from sqlalchemy import select
            from database.models import Facility
            res = await db.execute(
                select(Facility).where(Facility.facility_id == data["facility_id"])
            )
            if res.scalar_one_or_none() is None:
                db.add(Facility(id=str(uuid.uuid4()), **data))
                print(f"  [ok] Facility seeded: {data['facility_name']}")
            else:
                print(f"  [--] Facility already exists: {data['facility_name']}")

        # Seed ambulances
        for data in SEED_AMBULANCES:
            from database.models import Ambulance
            from sqlalchemy import select
            res = await db.execute(
                select(Ambulance).where(Ambulance.ambulance_id == data["ambulance_id"])
            )
            if res.scalar_one_or_none() is None:
                db.add(Ambulance(id=str(uuid.uuid4()), **data))
                print(f"  [ok] Ambulance seeded: {data['ambulance_id']}")
            else:
                print(f"  [--] Ambulance already exists: {data['ambulance_id']}")

        await db.commit()
        print("\nSeeding complete.")


if __name__ == "__main__":
    print("Seeding database...")
    asyncio.run(seed())
