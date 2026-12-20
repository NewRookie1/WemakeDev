import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import PrescriptionModel from "@/model/Prescription"
import { resolvePatient } from "@/lib/resolve-patient"
import { hasPermission } from "@/lib/permissions"
import { resolveFacilityForWrite } from "@/lib/resolve-facility"
import { resolvePatientScope } from "@/lib/patient-scope"

export async function GET(req: Request) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const patientId = searchParams.get("patientId")
  const caseFileId = searchParams.get("caseFileId")
  const status = searchParams.get("status")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: Record<string, string> = {}

  if (patientId) {
    query.patientId = patientId
  }

  if (caseFileId) {
    query.caseFileId = caseFileId
  }

  if (status) {
    query.status = status
  }

  // Patient role: own records only (all other roles behave exactly as before).
  try {
    const session = await getServerSession(authOptions).catch(() => null)
    if (session?.user && (session.user.role as string) === "patient") {
      const scope = await resolvePatientScope(session.user.id, "patient")
      query.patientId = String(scope.patientId)
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
  }

  // Phase C: populate removed on list GET — no consumer renders populated
  // patient subfields (callers use denormalized patientName). Lean +
  // projection keeps the payload small; pagination defaults to 25 with total.
  const [prescriptions, total] = await Promise.all([
    PrescriptionModel.find(query)
      .sort({ createdAt: -1 })
      .select("-__v")
      .lean()
      .limit(limit)
      .skip(skip),
    PrescriptionModel.countDocuments(query),
  ])

  return NextResponse.json({
    success: true,
    prescriptions,
    total,
    limit,
    skip,
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }

  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  
  if (!hasPermission(role, "prescriptions:write")) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot create prescriptions. Only Doctors and Admins can create prescriptions.` },
      { status: 403 }
    )
  }

  try {
    await dbConnect()

    const body = await req.json()

    let patient
    try {
      patient = await resolvePatient(body.patientId)
    } catch (error: any) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 })
    }

    const prescription = await PrescriptionModel.create({
      ...body,
      patientId: patient._id,
      patientName: body.patientName || patient.name,
      ...(await resolveFacilityForWrite(
        body.facilityId,
        body.facilityName,
        body.facilityType,
        session.user.id
      )),
      doctorId: session.user.id,
      doctorName: session.user.name || "Doctor",
      prescribedBy: session.user.id,
      prescribedByName: session.user.name,
    })

    return NextResponse.json({
      success: true,
      prescription,
    })
  } catch (error: any) {
    console.error("Prescription creation error:", error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}
