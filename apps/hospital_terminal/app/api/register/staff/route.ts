import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { homeForRole } from "@/lib/route-home"

// Public: register any non-doctor staff user under an existing facility —
// pharmacist, lab technician, receptionist, HR, admin-staff, view-only user.
// Doctors use /api/register/doctor (full profile); facilities use
// /api/register/hospital; patients are NOT self-registerable here (a patient
// login requires a linkedPatientId — created by staff in /admin/users);
// superadmin is platform-provisioned only.
const STAFF_ROLES = ["pharmacist", "lab_technician", "receptionist", "hr", "admin", "user"] as const

export async function POST(req: Request) {
  const body = await req.json()
  const { name, phone, email, specialization, facilityId, mpin, role } = body
  if (!name || !facilityId || !mpin) {
    return NextResponse.json({ success: false, message: "Name, facility + MPIN required." }, { status: 400 })
  }
  const safeRole = (STAFF_ROLES as readonly string[]).includes(role) ? role : null
  if (!safeRole) {
    return NextResponse.json(
      { success: false, message: `Role must be one of: ${STAFF_ROLES.join(", ")}.` },
      { status: 400 },
    )
  }
  await dbConnect()
  const facility = await UserModel.findOne({ facilityId, facilityType: { $in: ["hospital", "clinic", "lab"] } })
  if (!facility) {
    return NextResponse.json({ success: false, message: "Facility not found." }, { status: 400 })
  }
  const mpinTaken = await UserModel.findOne({ mpin: String(mpin) })
  if (mpinTaken) {
    return NextResponse.json({ success: false, message: "That MPIN is already in use." }, { status: 400 })
  }
  const user = await UserModel.create({
    name,
    mpin: String(mpin),
    ...(email ? { email: String(email).toLowerCase().trim() } : {}),
    role: safeRole,
    specialization: specialization || undefined,
    phone: phone || undefined,
    facilityId,
    // Inherit the facility kind so lab/clinic login gating + panels work.
    facilityType: facility.facilityType,
  }).catch(() => null)
  if (!user) {
    return NextResponse.json({ success: false, message: "Could not register — that email may already be in use." }, { status: 400 })
  }
  return NextResponse.json({
    success: true,
    user: {
      name: user.name,
      mpin: user.mpin,
      role: user.role,
      facilityId: user.facilityId,
      facilityType: user.facilityType,
      home: homeForRole(user.role, user.facilityType),
    },
  })
}
