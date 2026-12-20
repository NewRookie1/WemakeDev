import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseFileModel from "@/model/CaseFile"
import CaseFieldAuditModel, { CASE_AUDITED_FIELDS } from "@/model/CaseFieldAudit"
import { resolvePatient } from "@/lib/resolve-patient"
import { hasPermission } from "@/lib/permissions"
import { resolveFacilityForWrite } from "@/lib/resolve-facility"
import { computeCaseContentHash, contentOf, CASE_HASH_VERSION } from "@/lib/case-hash"
import { appendCaseEvent } from "@/lib/case-events"
import { snapshotField } from "@/lib/case-sections"
import { resolvePatientScope } from "@/lib/patient-scope"

export async function GET(req: Request) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const patientId = searchParams.get("patientId")
  const status = searchParams.get("status")
  const contentHash = searchParams.get("contentHash")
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

  if (contentHash) {
    query.contentHash = contentHash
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
  // patient subfields (callers use idOf() + denormalized patientName). Lean +
  // projection keeps the payload small; pagination defaults to 25 with total.
  const [cases, total] = await Promise.all([
    CaseFileModel.find(query)
      .sort({ createdAt: -1 })
      .select("-__v")
      .lean()
      .limit(limit)
      .skip(skip),
    CaseFileModel.countDocuments(query),
  ])

  return NextResponse.json({
    success: true,
    cases,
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
  
  if (!hasPermission(role, "cases:write")) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot create case files. Only Doctors and Admins can create case files.` },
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

    // Hash the clinical content for duplicate detection before writing.
    const contentHash = computeCaseContentHash(contentOf(body))
    const existing = await CaseFileModel.findOne({ patientId: patient._id, contentHash }).select(
      "_id diagnosis createdAt doctorName facilityName status revision"
    )
    if (existing && !body.allowDuplicate) {
      await appendCaseEvent({
        caseFileId: existing._id as any,
        patientId: patient._id,
        type: "case.duplicate_blocked",
        actor: { id: session.user.id, name: session.user.name, role },
        payload: { attemptedHash: contentHash, diagnosis: body.diagnosis },
      })
      return NextResponse.json(
        {
          success: false,
          duplicate: true,
          message: "An identical case file already exists for this patient. Pass allowDuplicate: true to file it again.",
          contentHash,
          existingCase: existing,
        },
        { status: 409 }
      )
    }

    const caseFile = await CaseFileModel.create({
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
      createdBy: session.user.id,
      createdByName: session.user.name,
      revision: 0,
      contentHash,
      hashVersion: CASE_HASH_VERSION,
    })

    // Seed the updateable per-field audit trail with the initial values.
    const actor = { id: session.user.id, name: session.user.name, role }
    await CaseFieldAuditModel.insertMany(
      (CASE_AUDITED_FIELDS as readonly string[]).map((field) => ({
        caseFileId: caseFile._id,
        patientId: patient._id,
        field,
        currentValue: snapshotField(caseFile, field as any),
        currentRevision: 0,
        history: [
          {
            value: snapshotField(caseFile, field as any),
            changedBy: session.user.id,
            changedByName: session.user.name,
            changedAt: new Date(),
            reason: "Initial filing",
            revision: 0,
          },
        ],
      }))
    )

    await appendCaseEvent({
      caseFileId: caseFile._id as any,
      patientId: patient._id,
      type: body.allowDuplicate && existing ? "case.duplicate_override" : "case.created",
      actor,
      facilityId: (caseFile as any).facilityId,
      payload: {
        revision: 0,
        contentHash,
        diagnosis: caseFile.diagnosis,
        duplicateOf: existing ? String(existing._id) : undefined,
      },
    })

    return NextResponse.json({
      success: true,
      caseFile,
    })
  } catch (error: any) {
    console.error("Case file creation error:", error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}
