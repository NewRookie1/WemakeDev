import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import FacilityModel from "@/model/Facility"
import { PatientMirror, AppointmentMirror } from "@/model/Clinical"

async function requireSuper() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "superadmin") {
    return null
  }
  return session
}

function effectiveLicenseStatus(license: any): string {
  const stored = license?.status || "pending"
  if (stored === "active" && license?.expiresAt && new Date(license.expiresAt) < new Date()) {
    return "expired"
  }
  return stored
}

// Every hospital / clinic / lab on the platform: rich registration docs
// merged with their admin login (contact + MPIN), live staff / patient /
// appointment counts, and the license record under review.
export async function GET(req: Request) {
  const session = await requireSuper()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  await dbConnect()
  // Phase C: pagination for the facilities list (default 25, max 200 to honor
  // full-list UIs requesting limit=200). Users stay full (admin console needs
  // them); totals included so UIs can request more.
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const [facilityDocs, users, staffByFacility, patientCounts, apptCounts, doctors] = await Promise.all([
    FacilityModel.find({}).sort({ createdAt: -1 }).lean(),
    UserModel.aggregate([
      {
        $project: {
          name: 1, role: 1, facilityType: 1, facilityId: 1, mpin: 1,
          specialization: 1, phone: 1, active: 1, createdAt: 1,
          hasPassword: { $gt: [{ $strLenCP: { $ifNull: ["$password", ""] } }, 0] },
          hasMpin: { $gt: [{ $strLenCP: { $ifNull: ["$mpin", ""] } }, 0] },
        },
      },
      { $sort: { createdAt: -1 } },
    ]),
    UserModel.aggregate([
      { $group: { _id: "$facilityId", staff: { $sum: 1 }, doctors: { $sum: { $cond: [{ $eq: ["$role", "doctor"] }, 1, 0] } }, techs: { $sum: { $cond: [{ $eq: ["$role", "lab_technician"] }, 1, 0] } } } },
    ]),
    PatientMirror().aggregate([{ $group: { _id: "$facilityId", patients: { $sum: 1 } } }]),
    AppointmentMirror().aggregate([
      { $match: { status: { $in: ["scheduled", "rescheduled"] } } },
      { $group: { _id: "$facilityId", upcoming: { $sum: 1 } } },
    ]),
    UserModel.countDocuments({ role: "doctor" }),
  ])

  const staffMap = new Map((staffByFacility as any[]).map((r) => [String(r._id || ""), r]))
  const patientMap = new Map((patientCounts as any[]).map((r) => [String(r._id || ""), r.patients]))
  const apptMap = new Map((apptCounts as any[]).map((r) => [String(r._id || ""), r.upcoming]))
  const usersByFacility = new Map<string, any[]>()
  for (const u of users as any[]) {
    const fid = String(u.facilityId || "")
    if (!usersByFacility.has(fid)) usersByFacility.set(fid, [])
    usersByFacility.get(fid)!.push(u)
  }

  // Admin login per facility (contact person + MPIN for resets).
  const adminByFacility = new Map<string, any>()
  for (const u of users as any[]) {
    if (u.role === "admin" && u.facilityId && !adminByFacility.has(String(u.facilityId))) {
      adminByFacility.set(String(u.facilityId), u)
    }
  }

  const seen = new Set<string>()
  const facilities: any[] = []

  const pushRow = (fid: string, doc: any) => {
    if (!fid || seen.has(fid)) return
    seen.add(fid)
    const admin = adminByFacility.get(fid)
    const staff = staffMap.get(fid) as any
    facilities.push({
      facilityId: fid,
      name: doc?.basic?.name || admin?.name?.replace(/ Admin$/, "") || fid,
      facilityType: doc?.facilityType || admin?.facilityType || "hospital",
      city: doc?.location?.city || "",
      state: doc?.location?.state || "",
      phone: doc?.basic?.phone || admin?.phone || "",
      regNumber: doc?.basic?.regNumber || "",
      accreditation: doc?.basic?.accreditation || "",
      registeredAt: doc?.createdAt || admin?.createdAt || null,
      adminName: admin?.name || "",
      adminMpin: admin?.mpin || "",
      adminHasPassword: admin ? !!admin.hasPassword : false,
      adminId: admin?._id || null,
      license: doc?.license || null,
      licenseStatus: effectiveLicenseStatus(doc?.license),
      staff: staff?.staff || 0,
      doctors: staff?.doctors || 0,
      techs: staff?.techs || 0,
      patients: patientMap.get(fid) || 0,
      upcomingAppointments: apptMap.get(fid) || 0,
      hasRegisterRecord: !!doc,
    })
  }

  for (const doc of facilityDocs as any[]) pushRow(String(doc.facilityId || ""), doc)
  // Facilities that only exist as login users (no register record yet).
  for (const fid of usersByFacility.keys()) {
    if (fid) pushRow(fid, null)
  }

  const total = facilities.length
  const paged = facilities.slice(skip, skip + limit)

  return NextResponse.json({ success: true, facilities: paged, users, doctorCount: doctors, total, limit, skip, totalUsers: (users as any[]).length })
}

// Add facility / staff, reset MPIN or password, update license, or remove.
export async function POST(req: Request) {
  const session = await requireSuper()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const { action } = body
  await dbConnect()

  if (action === "add") {
    const { name, mpin, role, facilityType, facilityId, specialization } = body
    if (!name || !mpin || !role) {
      return NextResponse.json({ success: false, message: "name, mpin, role required" }, { status: 400 })
    }
    if (await UserModel.findOne({ mpin: String(mpin) })) {
      return NextResponse.json({ success: false, message: "MPIN already in use" }, { status: 400 })
    }
    const user = await UserModel.create({
      name,
      mpin: String(mpin),
      role,
      facilityType: facilityType || undefined,
      facilityId: facilityId || "FAC-HOSP-001",
      specialization,
    })
    const obj = user.toObject() as any
    delete obj.password
    return NextResponse.json({ success: true, user: obj })
  }

  if (action === "reset-mpin") {
    const { id, mpin } = body
    if (!id || !mpin) {
      return NextResponse.json({ success: false, message: "id + mpin required" }, { status: 400 })
    }
    if (await UserModel.findOne({ mpin: String(mpin) })) {
      return NextResponse.json({ success: false, message: "MPIN already in use" }, { status: 400 })
    }
    await UserModel.findByIdAndUpdate(id, { mpin: String(mpin) })
    return NextResponse.json({ success: true })
  }

  if (action === "reset-password") {
    const { id, password } = body
    if (!id || !password || String(password).length < 6) {
      return NextResponse.json({ success: false, message: "id + password (min 6 chars) required" }, { status: 400 })
    }
    const user = await UserModel.findById(id)
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 })
    // Assignment + save() so the pre-save hook hashes the password.
    user.password = String(password)
    await user.save()
    return NextResponse.json({ success: true })
  }

  if (action === "license-update") {
    const { facilityId, license } = body as { facilityId: string; license: any }
    if (!facilityId || !license) {
      return NextResponse.json({ success: false, message: "facilityId + license required" }, { status: 400 })
    }
    const allowed = ["active", "pending", "suspended", "expired"]
    if (license.status && !allowed.includes(license.status)) {
      return NextResponse.json({ success: false, message: "Invalid license status" }, { status: 400 })
    }
    const set: Record<string, any> = {
      "license.verifiedAt": new Date(),
      "license.verifiedBy": (session.user as any).name || "superadmin",
    }
    if (license.status !== undefined) set["license.status"] = license.status
    if (license.number !== undefined) set["license.number"] = String(license.number)
    if (license.issuedAt !== undefined) set["license.issuedAt"] = license.issuedAt ? new Date(license.issuedAt) : null
    if (license.expiresAt !== undefined) set["license.expiresAt"] = license.expiresAt ? new Date(license.expiresAt) : null
    if (license.notes !== undefined) set["license.notes"] = String(license.notes)
    const doc = await FacilityModel.findOneAndUpdate(
      { facilityId },
      { $set: set, $setOnInsert: { facilityId, facilityType: "hospital" } },
      { new: true, upsert: true }
    ).lean()
    return NextResponse.json({ success: true, license: (doc as any)?.license || null })
  }

  if (action === "remove") {
    const { id } = body
    if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 })
    await UserModel.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 })
}
