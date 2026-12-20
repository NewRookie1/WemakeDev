import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import FacilityModel from "@/model/Facility"

// Hospital profile, strictly bound to the caller's own facility: HR and
// hospital admins can view + edit their ENTIRE hospital record, but never
// another facility's.
async function requireHr() {
  const session = await getServerSession(authOptions)
  if (!session?.user || !["admin", "hr"].includes((session.user as any).role)) {
    return null
  }
  return session
}

async function ownFacilityId(session: any): Promise<string> {
  const fromSession = (session.user as any)?.facilityId as string | undefined
  if (fromSession) return fromSession
  await dbConnect()
  const me = await UserModel.findById(session.user.id).select("facilityId").lean() as any
  return me?.facilityId ? String(me.facilityId) : "FAC-HOSP-001"
}

const SECTION_KEYS: Record<string, string[]> = {
  basic: ["name", "nature", "logoUrl", "regNumber", "accreditation", "establishedYear", "website", "phone", "altPhone", "email", "emergencyNumber"],
  location: ["address", "city", "district", "state", "lat", "lng", "parking", "ambulanceEntrance", "emergencyEntrance"],
  emergency: ["available247", "traumaCentre", "ambulanceAvailable", "icuAmbulance", "neonatalAmbulance", "emergencyContact", "edStatus", "waitingMins", "receivingCapability"],
  operations: ["open", "emergency247", "opdHours", "visitingHours", "admissionProcedure", "referralProcedure", "insurance", "cashless"],
  ambulance: ["count", "types", "responseMins", "chargePerKm", "serviceRadiusKm", "gpsTracking", "contact"],
  capacity: ["totalBeds", "availableBeds", "icuBeds", "icuAvailable", "nicuBeds", "picuBeds", "generalBeds", "isolationBeds", "ventilators", "oxygen", "bloodBank"],
}
const NUM_KEYS = new Set([
  "location.lat", "location.lng",
  "emergency.waitingMins",
  "capacity.totalBeds", "capacity.availableBeds", "capacity.icuBeds", "capacity.icuAvailable",
  "capacity.nicuBeds", "capacity.picuBeds", "capacity.generalBeds", "capacity.isolationBeds",
  "capacity.ventilators",
  "ambulance.count", "ambulance.responseMins", "ambulance.chargePerKm", "ambulance.serviceRadiusKm",
])

const BOOL_KEYS = new Set([
  "location.parking",
  "emergency.available247", "emergency.traumaCentre", "emergency.ambulanceAvailable",
  "emergency.icuAmbulance", "emergency.neonatalAmbulance",
  "capacity.bloodBank",
  "operations.open", "operations.emergency247", "operations.cashless",
  "ambulance.gpsTracking",
])

const LIST_KEYS = new Set(["departments", "facilities", "services", "ambulance.types"])

function cleanValue(path: string, value: any): any {
  if (value === undefined) return undefined
  if (NUM_KEYS.has(path)) {
    if (value === null || value === "") return null
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }
  if (BOOL_KEYS.has(path)) return value === true
  if (LIST_KEYS.has(path)) {
    if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 100)
    return String(value ?? "").split(",").map((v) => v.trim()).filter(Boolean).slice(0, 100)
  }
  if (typeof value === "string") return value.slice(0, 2000)
  return value
}

function cleanDoctors(list: any): any[] {
  if (!Array.isArray(list)) return []
  return list
    .filter((d) => d && String(d.name || "").trim() !== "")
    .slice(0, 200)
    .map((d) => ({
      name: String(d.name || "").slice(0, 200),
      specialization: String(d.specialization || "").slice(0, 200),
      qualification: String(d.qualification || "").slice(0, 200),
      department: String(d.department || "").slice(0, 200),
      experience: String(d.experience || "").slice(0, 200),
      availability: String(d.availability || "").slice(0, 200),
      opdTimings: String(d.opdTimings || "").slice(0, 200),
      emergencyDuty: d.emergencyDuty === true,
    }))
}

export async function GET() {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  await dbConnect()
  const fid = await ownFacilityId(session)
  const doc = await FacilityModel.findOne({ facilityId: fid }).lean()
  return NextResponse.json({ success: true, facility: doc || null, facilityId: fid })
}

export async function PUT(req: Request) {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  await dbConnect()
  const fid = await ownFacilityId(session)

  // The record being edited must be the caller's own facility — never another.
  const targetId = String(body.facilityId || fid)
  if (targetId !== fid) {
    return NextResponse.json({ success: false, message: "You can only edit your own hospital." }, { status: 403 })
  }

  const set: Record<string, any> = {}
  for (const [section, keys] of Object.entries(SECTION_KEYS)) {
    const part = body[section]
    if (!part || typeof part !== "object") continue
    for (const key of keys) {
      if (!(key in part)) continue
      const path = `${section}.${key}`
      const v = cleanValue(path, (part as any)[key])
      if (v !== undefined) set[path] = v
    }
  }
  for (const key of ["departments", "facilities", "services"]) {
    if (body[key] !== undefined) set[key] = cleanValue(key, body[key])
  }
  if (body.doctors !== undefined) set["doctors"] = cleanDoctors(body.doctors)
  if (body.facilityType !== undefined && ["hospital", "clinic", "lab"].includes(body.facilityType)) {
    set["facilityType"] = body.facilityType
  }

  if (Object.keys(set).length === 0) {
    return NextResponse.json({ success: false, message: "Nothing to update." }, { status: 400 })
  }

  const doc = await FacilityModel.findOneAndUpdate(
    { facilityId: fid },
    { $set: set, $setOnInsert: { facilityId: fid } },
    { new: true, upsert: true }
  ).lean()
  return NextResponse.json({ success: true, facility: doc })
}
