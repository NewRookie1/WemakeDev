import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import DoctorModel from "@/model/Doctor"

// Public: register a doctor with full 6-section details under a facility.
// The login User (role doctor, MPIN) is what the terminal accepts — zero
// changes needed there. The Doctor doc holds every detail.
export async function POST(req: Request) {
  const body = await req.json()
  const { name, phone, specialization, facilityId, mpin, doctor } = body
  if (!name || !facilityId || !mpin) {
    return NextResponse.json({ success: false, message: "Name, facility + MPIN required." }, { status: 400 })
  }
  const doctorEmail = String(body.email || doctor?.contact?.email || doctor?.basic?.email || "").trim().toLowerCase()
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
    ...(doctorEmail ? { email: doctorEmail } : {}),
    role: "doctor",
    specialization: specialization || doctor?.specialization?.primary || "General Medicine",
    phone: phone || doctor?.contact?.phone,
    facilityId,
  })
  await DoctorModel.create({
    userId: user._id,
    facilityId,
    basic: { ...doctor?.basic, fullName: name },
    specialization: doctor?.specialization,
    association: { ...doctor?.association, hospitalName: doctor?.association?.hospitalName || facility.name },
    availability: doctor?.availability,
    contact: { ...doctor?.contact, phone: phone || doctor?.contact?.phone },
    professional: doctor?.professional,
  })
  return NextResponse.json({
    success: true,
    doctor: { name: user.name, mpin: user.mpin, facilityId: user.facilityId },
  })
}
