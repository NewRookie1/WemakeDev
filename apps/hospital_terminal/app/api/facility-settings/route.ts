import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import FacilitySettingModel from "@/model/FacilitySetting"
import UserModel from "@/model/User"
import { hasPermission } from "@/lib/permissions"

// Own-facility settings, so a lab / clinic can toggle its own auto-assign
// without seeing other facilities. Admins may pass ?facilityId= to inspect
// or update any facility.
async function ownFacilityId(session: any, override?: string | null) {
  const role = session.user.role as string
  if (override && role === "admin") return override
  const fid = (session.user as any).facilityId as string | undefined
  if (fid) return fid
  const me = await UserModel.findById(session.user.id).select("facilityId").lean() as any
  if (me?.facilityId) return String(me.facilityId)
  return "FAC-HOSP-001"
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()
  const { searchParams } = new URL(req.url)
  const facilityId = await ownFacilityId(session, searchParams.get("facilityId"))
  const setting = await FacilitySettingModel.findOne({ facilityId }).lean()
  return NextResponse.json({
    success: true,
    setting: setting || { facilityId, autoAssignAppointments: false },
  })
}

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "lab_technician" | "receptionist" | "user"
  if (!hasPermission(role, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to change facility settings." }, { status: 403 })
  }

  await dbConnect()
  const body = await req.json()
  const facilityId = await ownFacilityId(session, body.facilityId)
  const autoAssignAppointments = body.autoAssignAppointments === true

  const setting = await FacilitySettingModel.findOneAndUpdate(
    { facilityId },
    {
      $set: {
        autoAssignAppointments,
        updatedBy: session.user.id,
        updatedByName: session.user.name,
      },
    },
    { new: true, upsert: true }
  )

  return NextResponse.json({ success: true, setting })
}
