import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"

// Hospital HR / hospital admin staff management, strictly bound to the
// caller's own facility: nobody here can see or touch another hospital's
// people. HR users may edit login details of OPD doctors and lab
// technicians only; hospital admins may manage every role in their own
// facility. Superadmin keeps global power via the :3005 control API.
const HR_EDITABLE_ROLES = ["doctor", "lab_technician"]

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

// Legacy users without a facilityId belong to the default hospital.
function facilityQuery(fid: string): Record<string, any> {
  if (fid === "FAC-HOSP-001") {
    return { $or: [{ facilityId: fid }, { facilityId: { $exists: false } }, { facilityId: "" }, { facilityId: null }] }
  }
  return { facilityId: fid }
}

function publicUser(u: any) {
  const obj = typeof u.toObject === "function" ? u.toObject() : { ...u }
  delete obj.password
  return obj
}

export async function GET(req: Request) {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  await dbConnect()
  const fid = await ownFacilityId(session)
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  const q = facilityQuery(fid)
  const [users, total] = await Promise.all([
    UserModel.find(q).select("-password -__v").sort({ createdAt: -1 }).lean().limit(limit).skip(skip),
    UserModel.countDocuments(q),
  ])
  return NextResponse.json({ success: true, users, facilityId: fid, total, limit, skip })
}

export async function POST(req: Request) {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const { name, mpin, role, specialization, phone } = body
  if (!name || !mpin || !role) {
    return NextResponse.json({ success: false, message: "name, mpin, role required" }, { status: 400 })
  }
  await dbConnect()
  const existing = await UserModel.findOne({ mpin: String(mpin) })
  if (existing) {
    return NextResponse.json({ success: false, message: "MPIN already in use" }, { status: 400 })
  }
  const fid = await ownFacilityId(session)
  const user = await UserModel.create({
    name,
    mpin: String(mpin),
    role,
    specialization,
    phone,
    facilityId: fid,
  })
  return NextResponse.json({ success: true, user: publicUser(user) })
}

// Edit login details (name, MPIN, password, specialization, phone, active).
// HR is limited to OPD doctors + lab technicians of their own hospital;
// hospital admins may edit any role in their own hospital (never superadmin).
export async function PATCH(req: Request) {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const { id, name, mpin, password, specialization, phone, active } = body
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 })
  await dbConnect()

  const fid = await ownFacilityId(session)
  const target = await UserModel.findById(id)
  if (!target) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 })

  const targetFid = target.facilityId ? String(target.facilityId) : "FAC-HOSP-001"
  if (targetFid !== fid) {
    return NextResponse.json({ success: false, message: "You can only manage staff of your own hospital." }, { status: 403 })
  }
  if (target.role === "superadmin") {
    return NextResponse.json({ success: false, message: "Superadmin accounts cannot be edited here." }, { status: 403 })
  }

  const callerRole = (session.user as any).role as string
  if (callerRole === "hr" && !HR_EDITABLE_ROLES.includes(target.role)) {
    return NextResponse.json(
      { success: false, message: "HR may only edit login details of OPD doctors and lab technicians. Ask your hospital admin for other roles." },
      { status: 403 }
    )
  }

  if (name !== undefined) {
    if (!String(name).trim()) return NextResponse.json({ success: false, message: "name cannot be empty" }, { status: 400 })
    target.name = String(name).trim()
  }
  if (mpin !== undefined && String(mpin).trim() !== "") {
    const clash = await UserModel.findOne({ mpin: String(mpin), _id: { $ne: target._id } })
    if (clash) return NextResponse.json({ success: false, message: "MPIN already in use" }, { status: 400 })
    target.mpin = String(mpin)
  }
  if (password !== undefined && String(password) !== "") {
    if (String(password).length < 6) {
      return NextResponse.json({ success: false, message: "password must be at least 6 characters" }, { status: 400 })
    }
    // Assignment + save() so the pre-save hook hashes it.
    target.password = String(password)
  }
  if (specialization !== undefined) target.specialization = String(specialization)
  if (phone !== undefined) target.phone = String(phone)
  if (active !== undefined) target.active = active === true

  await target.save()
  return NextResponse.json({ success: true, user: publicUser(target) })
}

export async function DELETE(req: Request) {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 })
  await dbConnect()
  const fid = await ownFacilityId(session)
  const target = await UserModel.findById(id).select("facilityId role")
  if (!target) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 })
  const targetFid = (target as any).facilityId ? String((target as any).facilityId) : "FAC-HOSP-001"
  if (targetFid !== fid) {
    return NextResponse.json({ success: false, message: "You can only manage staff of your own hospital." }, { status: 403 })
  }
  if ((target as any).role === "superadmin") {
    return NextResponse.json({ success: false, message: "Superadmin accounts cannot be removed here." }, { status: 403 })
  }
  await UserModel.findByIdAndDelete(id)
  return NextResponse.json({ success: true })
}
