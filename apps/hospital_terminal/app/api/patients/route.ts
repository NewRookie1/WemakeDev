import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import PatientModel from "@/model/Patient"
import { hasPermission, getEditableFields } from "@/lib/permissions"
import { resolvePatientScope } from "@/lib/patient-scope"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }

  await dbConnect()

  const { searchParams } = new URL(req.url)
  const assigned = searchParams.get("assigned")
  const priority = searchParams.get("priority")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: Record<string, number | boolean | string> = {}

  if (assigned !== null) {
    query.assigned = assigned === "true"
  }

  if (priority) {
    query.priority = parseInt(priority)
  }

  // Patient role: own record only (all other roles behave exactly as before).
  if ((session.user.role as string) === "patient") {
    try {
      const scope = await resolvePatientScope(session.user.id, "patient")
      const own = await PatientModel.findById(scope.patientId)
      return NextResponse.json({ success: true, patients: own ? [own] : [] })
    } catch (err: any) {
      return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
    }
  }

  const patients = await PatientModel.find(query).sort({ priority: 1, createdAt: 1 }).select("-__v").lean().limit(limit).skip(skip)
  const total = await PatientModel.countDocuments(query)

  return NextResponse.json({
    success: true,
    patients,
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
  
  if (!hasPermission(role, "patients:write")) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot create patients. Only Admin, Doctor, and Receptionist can add patients.` },
      { status: 403 }
    )
  }

  try {
    await dbConnect()

    const body = await req.json()

    if (role === "receptionist") {
      const allowedFields = getEditableFields(role, "patient")
      const filteredBody: any = {}
      allowedFields.forEach(field => {
        if (field !== "*" && body[field] !== undefined) {
          filteredBody[field] = body[field]
        }
      })
      filteredBody.priority = body.priority || 4
      filteredBody.condition = body.condition || "General"
      body.priority = filteredBody.priority
      body.condition = filteredBody.condition
    }

    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substring(2, 6)
    const patientId = `P-${timestamp}${random}`.toUpperCase()

    const patient = await PatientModel.create({
      ...body,
      facilityId: body.facilityId || "FAC-HOSP-001",
      patientId,
      assigned: false,
    })

    return NextResponse.json({
      success: true,
      patient,
      accessLevel: role === "admin" || role === "doctor" ? "full" : "edit-general"
    })
  } catch (error: any) {
    console.error("Patient creation error:", error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}
