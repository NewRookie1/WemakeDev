import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseEventModel from "@/model/CaseEvent"
import CaseFileModel from "@/model/CaseFile"
import { hasPermission } from "@/lib/permissions"
import { verifyEventChain } from "@/lib/case-events"
import { resolvePatientScope, isOwnRecord } from "@/lib/patient-scope"

// GET /api/cases/[id]/events?verify=1
// Reads the immutable event log (append-only: no PUT/PATCH/DELETE exists).
// ?verify=1 replays the hash chain and reports tampering.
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
  const events = await CaseEventModel.find({ caseFileId: id }).sort({ seq: 1 })
  const out: any = { success: true, events }
  if (new URL(req.url).searchParams.get("verify") === "1") {
    out.verification = await verifyEventChain(id)
  }
  return NextResponse.json(out)
}
