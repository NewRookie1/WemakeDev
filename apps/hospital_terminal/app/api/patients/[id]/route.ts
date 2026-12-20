import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import PatientModel from "@/model/Patient"
import BedModel from "@/model/Bed"
import { resolvePatientScope } from "@/lib/patient-scope"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { id } = await params
  const patient = await PatientModel.findById(id)

  if (!patient) {
    return NextResponse.json(
      { success: false, message: "Patient not found" },
      { status: 404 }
    )
  }

  // Patient role: own record only.
  if ((session.user.role as string) === "patient") {
    try {
      const scope = await resolvePatientScope(session.user.id, "patient")
      if (String(patient._id) !== String(scope.patientId)) {
        return NextResponse.json({ success: false, message: "Not authorised to view this record." }, { status: 403 })
      }
    } catch (err: any) {
      return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
    }
  }

  let bed = null
  if (patient.bedId) {
    bed = await BedModel.findById(patient.bedId)
  }

  return NextResponse.json({
    success: true,
    patient,
    bed,
  })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  try {
    await dbConnect()

    // Patient role is view-only: no patient-record edits.
    if ((session.user.role as string) === "patient") {
      return NextResponse.json({ success: false, message: "Not authorised to edit patient records." }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()

    const patient = await PatientModel.findByIdAndUpdate(id, body, { new: true })

    if (!patient) {
      return NextResponse.json(
        { success: false, message: "Patient not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      patient,
    })
  } catch (error: any) {
    console.error("Patient update error:", error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }
  // if (!session?.user || (session.user.role !== "admin" && session.user.role !== "doctor")) {
  //   return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  // }

  try {
    await dbConnect()

    // Patient role is view-only: no patient-record deletes.
    if ((session.user.role as string) === "patient") {
      return NextResponse.json({ success: false, message: "Not authorised to delete patient records." }, { status: 403 })
    }

    const { id } = await params

    const patient = await PatientModel.findByIdAndDelete(id)

    if (!patient) {
      return NextResponse.json(
        { success: false, message: "Patient not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Patient deleted",
    })
  } catch (error: any) {
    console.error("Patient delete error:", error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}
