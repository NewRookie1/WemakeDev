import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import TestReportModel from "@/model/TestReport"
import mongoose from "mongoose"
import { resolvePatient } from "@/lib/resolve-patient"
import { hasPermission } from "@/lib/permissions"
import { resolveFacilityForWrite } from "@/lib/resolve-facility"
import { resolvePatientScope } from "@/lib/patient-scope"
import { getSessionFacility } from "@/lib/facility-scope"

export async function GET(req: Request) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const patientId = searchParams.get("patientId")
  const status = searchParams.get("status")
  const facilityId = searchParams.get("facilityId")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: Record<string, string> = {}

  if (patientId) {
    query.patientId = patientId
  }

  if (status) {
    query.status = status
  }

  if (facilityId) {
    query.facilityId = facilityId
  } else {
    // Lab technicians only see their own facility's tests.
    try {
      const session = await getServerSession(authOptions).catch(() => null)
      if (session?.user && (session.user.role as string) === "lab_technician") {
        const fac = await getSessionFacility(session)
        if (fac.facilityId) query.facilityId = fac.facilityId
      }
    } catch {
      // ignore — fall through unscoped
    }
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

  // Phase C: populate KEPT — doctor/test-reports renders
  // report.patientName || report.patientId?.name fallback. Lean + projection
  // added; pagination defaults to 25 with total.
  const [reports, total] = await Promise.all([
    TestReportModel.find(query)
      .sort({ createdAt: -1 })
      .select("-__v")
      .populate("patientId")
      .lean()
      .limit(limit)
      .skip(skip),
    TestReportModel.countDocuments(query),
  ])

  return NextResponse.json({ success: true, testReports: reports, total, limit, skip })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }

  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  
  if (!hasPermission(role, "testReports:write")) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot create test reports. Only Doctors and Admins can create test reports.` },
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

    if (!mongoose.Types.ObjectId.isValid(session.user.id)) {
      return NextResponse.json({ success: false, message: "Invalid doctor session." }, { status: 400 })
    }

    const report = await TestReportModel.create({
      ...body,
      patientId: patient._id,
      ...(await resolveFacilityForWrite(
        body.facilityId,
        body.facilityName,
        body.facilityType,
        session.user.id
      )),
      doctorId: new mongoose.Types.ObjectId(session.user.id),
      doctorName: session.user.name,
      status: body.status || "pending",
    })

    return NextResponse.json({ success: true, testReport: report })
  } catch (error) {
    return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Error" }, { status: 500 })
  }
}
