import { dbConnect } from "@/lib/dbConnect"
import Bed from "@/model/Bed"
import Patient from "@/model/Patient"
import { NextResponse } from "next/server"

export async function POST() {

  await dbConnect()

  // 1. Get highest priority patient who is not assigned
  const patient = await Patient.findOne({ assigned: false }).sort({ priority: 1 })

  if (!patient) {
    return NextResponse.json({
      success: false,
      message: "No patients in queue"
    })
  }

  // 2. Atomically claim an available bed
  const bed = await Bed.findOneAndUpdate(
    { status: "available" },
    { $set: { status: "occupied", patientId: patient.patientId } },
    { new: true }
  )

  if (!bed) {
    return NextResponse.json({
      success: false,
      message: "No beds available"
    })
  }

  // 3. Mark patient as assigned
  patient.assigned = true
  patient.bedId = bed._id
  patient.assignedAt = new Date()
  await patient.save()

  return NextResponse.json({
    success: true,
    message: "Bed assigned successfully",
    patientId: patient.patientId,
    bed
  })
}