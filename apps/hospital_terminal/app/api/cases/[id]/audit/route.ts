import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseFieldAuditModel, { isAuditedField } from "@/model/CaseFieldAudit"
import CaseFileModel from "@/model/CaseFile"
import { hasPermission } from "@/lib/permissions"
import { resolvePatientScope, isOwnRecord } from "@/lib/patient-scope"

// GET /api/cases/[id]/audit?field=diagnosis
// Reads the updateable per-field audit trail. Omit ?field= for every field.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  if (!hasPermission(role, "cases:read")) {
    return NextResponse.json({ success: false, message: "Not authorised to read case files." }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const field = searchParams.get("field")
  if (field && !isAuditedField(field)) {
    return NextResponse.json({ success: false, message: `Unknown field "${field}".` }, { status: 400 })
  }

  await dbConnect()
  const { id } = await params
  // Patient role: own case file only.
  try {
    const scope = await resolvePatientScope(session.user.id, session.user.role)
    if (scope.restricted) {
      const owner = await CaseFileModel.findById(id).select("patientId")
      if (!owner || !isOwnRecord(owner, scope)) {
        return NextResponse.json({ success: false, message: "Not authorised to view this case file." }, { status: 403 })
      }
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
  }
  const query: Record<string, string> = { caseFileId: id }
  if (field) query.field = field
  const audit = await CaseFieldAuditModel.find(query).sort({ field: 1 })
  return NextResponse.json({ success: true, audit })
}
