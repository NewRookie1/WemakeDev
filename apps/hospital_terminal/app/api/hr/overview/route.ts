import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import PatientModel from "@/model/Patient"
import BedModel from "@/model/Bed"
import WardModel from "@/model/Ward"
import PrescriptionModel from "@/model/Prescription"
import AppointmentModel from "@/model/Appointment"

async function requireHr() {
  const session = await getServerSession(authOptions)
  if (!session?.user || !["admin", "hr"].includes((session.user as any).role)) {
    return null
  }
  return session
}

export async function GET() {
  const session = await requireHr()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  await dbConnect()
  const [staff, patients, bedsFree, bedsUsed, wards, rxActive, appts] = await Promise.all([
    UserModel.countDocuments({}),
    PatientModel.countDocuments({}),
    BedModel.countDocuments({ status: "available" }),
    BedModel.countDocuments({ status: "occupied" }),
    WardModel.countDocuments({}),
    PrescriptionModel.countDocuments({ status: "active" }),
    AppointmentModel.countDocuments({ status: "scheduled" }),
  ])
  return NextResponse.json({
    success: true,
    stats: { staff, patients, bedsFree, bedsUsed, wards, rxActive, appts },
  })
}
