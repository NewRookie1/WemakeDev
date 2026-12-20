import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseFileModel from "@/model/CaseFile"
import CaseFieldAuditModel from "@/model/CaseFieldAudit"
import CaseEventModel from "@/model/CaseEvent"
import { hasPermission } from "@/lib/permissions"
import { verifyEventChain } from "@/lib/case-events"
import { resolvePatientScope, isOwnRecord } from "@/lib/patient-scope"

// GET /api/cases/[id]?include=audit,events&verify=1
// Single case file with optional embedded audit trail / immutable event log.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  if (!hasPermission(role, "cases:read")) {
    return NextResponse.json({ success: false, message: "Not authorised to read case files." }, { status: 403 })
  }

  await dbConnect()
  const { id } = await params
  const { searchParams } = new URL(req.url)
  const include = (searchParams.get("include") || "").split(",").map((s) => s.trim()).filter(Boolean)

  const caseFile = await CaseFileModel.findById(id).populate("patientId")
  if (!caseFile) {
    return NextResponse.json({ success: false, message: "Case file not found." }, { status: 404 })
  }

  // Patient role: own case file only.
  try {
    const scope = await resolvePatientScope(session.user.id, session.user.role)
    if (!isOwnRecord(caseFile, scope)) {
      return NextResponse.json({ success: false, message: "Not authorised to view this case file." }, { status: 403 })
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
  }

  const out: any = { success: true, caseFile }
  if (include.includes("audit")) {
    out.audit = await CaseFieldAuditModel.find({ caseFileId: id }).sort({ field: 1 })
  }
  if (include.includes("events")) {
    out.events = await CaseEventModel.find({ caseFileId: id }).sort({ seq: 1 })
    if (searchParams.get("verify") === "1") {
      out.verification = await verifyEventChain(id)
    }
  }
  return NextResponse.json(out)
}
