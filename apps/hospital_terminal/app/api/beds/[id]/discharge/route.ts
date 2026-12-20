import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import Bed from "@/model/Bed"
import Patient from "@/model/Patient"

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id: bedId } = await context.params
    const { patientId } = await req.json()

    if (!bedId || !patientId) {
      return NextResponse.json({
        success: false,
        message: "Bed ID and Patient ID are required"
      }, { status: 400 })
    }

    const bed = await Bed.findById(bedId)
    if (!bed) {
      return NextResponse.json({
        success: false,
        message: "Bed not found"
      }, { status: 404 })
    }

    const patient = await Patient.findOne({ patientId: String(patientId) })
    if (!patient) {
      return NextResponse.json({
        success: false,
        message: "Patient not found"
      }, { status: 404 })
    }

    bed.status = "available"
    bed.patientId = undefined
    bed.priority = undefined
    await bed.save()

    patient.assigned = false
    patient.bedId = undefined
    patient.assignedAt = undefined
    await patient.save()

    return NextResponse.json({
      success: true,
      message: "Patient discharged successfully"
    })
  } catch (error: any) {
    console.error("Discharge error:", error)
    return NextResponse.json({
      success: false,
      message: error.message || "Error discharging patient"
    }, { status: 500 })
  }
}
