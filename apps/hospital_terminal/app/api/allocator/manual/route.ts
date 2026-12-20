import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import Bed from "@/model/Bed"
import Patient from "@/model/Patient"

export async function POST(req: Request) {
  try {
    await dbConnect()

    const { patientId, bedId } = await req.json()

    if (!patientId || !bedId) {
      return NextResponse.json({
        success: false,
        message: "Patient ID and Bed ID are required"
      }, { status: 400 })
    }

    const patient = await Patient.findById(patientId)
    if (!patient) {
      return NextResponse.json({
        success: false,
        message: "Patient not found"
      }, { status: 404 })
    }

    if (patient.assigned) {
      return NextResponse.json({
        success: false,
        message: "Patient is already assigned to a bed"
      }, { status: 400 })
    }

    const bed = await Bed.findById(bedId)
    if (!bed) {
      return NextResponse.json({
        success: false,
        message: "Bed not found"
      }, { status: 404 })
    }

    if (bed.status !== "available") {
      return NextResponse.json({
        success: false,
        message: "Bed is not available"
      }, { status: 400 })
    }

    bed.status = "occupied"
    bed.patientId = patient.patientId
    bed.priority = patient.priority
    await bed.save()

    patient.assigned = true
    patient.bedId = bed._id
    patient.assignedAt = new Date()
    await patient.save()

    return NextResponse.json({
      success: true,
      message: "Patient assigned successfully",
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        priority: patient.priority
      },
      bed: {
        bedNumber: bed.bedNumber,
        ward: bed.ward
      }
    })
  } catch (error: any) {
    console.error("Manual assign error:", error)
    return NextResponse.json({
      success: false,
      message: error.message || "Error assigning patient"
    }, { status: 500 })
  }
}
