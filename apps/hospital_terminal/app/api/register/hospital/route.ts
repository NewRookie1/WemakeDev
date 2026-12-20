import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import FacilityModel from "@/model/Facility"

// Public: register a facility (hospital | clinic | lab — the facilityType
// enum) with full details + its first admin. Pharmacy is not a standalone
// facilityType: pharmacy staff register under a facility with role
// "pharmacist" (see /api/register/staff) and land on /pharmacy.
// The admin User (with facilityType) is what the terminal lists as the
// facility — zero changes needed there. The Facility doc holds every detail.
// Omitting facilityType keeps the legacy behavior: "hospital".
const FACILITY_TYPES = ["hospital", "clinic", "lab"] as const

export async function POST(req: Request) {
  const body = await req.json()
  const { adminName, adminMpin, facility } = body
  const facilityType = FACILITY_TYPES.includes(body.facilityType) ? body.facilityType : "hospital"
  const name = facility?.basic?.name
  if (!name || !adminName || !adminMpin) {
    return NextResponse.json({ success: false, message: "Facility name, admin name + admin MPIN required." }, { status: 400 })
  }
  const adminEmail = String(body.adminEmail || facility?.basic?.email || "").trim().toLowerCase()
  await dbConnect()
  const mpinTaken = await UserModel.findOne({ mpin: String(adminMpin) })
  if (mpinTaken) {
    return NextResponse.json({ success: false, message: "That MPIN is already in use." }, { status: 400 })
  }
  const facilityId = `FAC-${Date.now().toString(36).toUpperCase()}`
  // One record: the admin carries facilityType + facilityId, which is how the
  // terminal lists facilities — no duplicate row needed.
  const admin = await UserModel.create({
    name: adminName,
    mpin: String(adminMpin),
    ...(adminEmail ? { email: adminEmail } : {}),
    role: "admin",
    facilityType,
    facilityId,
    phone: facility?.basic?.phone,
  })
  await FacilityModel.create({
    facilityId,
    facilityType,
    adminUserId: admin._id,
    basic: { ...facility.basic, name },
    location: facility.location,
    emergency: facility.emergency,
    departments: facility.departments || [],
    capacity: facility.capacity,
    doctors: (facility.doctors || []).filter((d: any) => d.name?.trim()),
    facilities: facility.facilities || [],
    services: facility.services || [],
    operations: facility.operations,
    ambulance: facility.ambulance,
  })
  return NextResponse.json({
    success: true,
    facility: { name, facilityId, facilityType },
    admin: { name: admin.name, mpin: admin.mpin },
  })
}
