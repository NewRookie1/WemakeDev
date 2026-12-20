import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseFileModel from "@/model/CaseFile"
import { hasPermission } from "@/lib/permissions"
import { recordFieldChange, snapshotField } from "@/lib/case-sections"
import { appendCaseEvent } from "@/lib/case-events"
import { resolvePatientScope, isOwnRecord } from "@/lib/patient-scope"

// Attachments are an independently updateable sub-resource:
// GET    /api/cases/[id]/attachments      — list
// POST   /api/cases/[id]/attachments      — add one { name, url, type?, reason? }
// DELETE /api/cases/[id]/attachments/[attachmentId] — remove one (see sibling route)
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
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
  const c = await CaseFileModel.findById(id).select("attachments revision patientId")
  if (!c) return NextResponse.json({ success: false, message: "Case file not found." }, { status: 404 })
  // Patient role: own case file only.
  try {
    const scope = await resolvePatientScope(session.user.id, session.user.role)
    if (!isOwnRecord(c, scope)) {
      return NextResponse.json({ success: false, message: "Not authorised to view this case file." }, { status: 403 })
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Not authorised." }, { status: err?.status || 403 })
  }
  return NextResponse.json({ success: true, attachments: (c as any).attachments || [], revision: (c as any).revision })
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  if (!hasPermission(role, "cases:write")) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot update case files. Only Doctors and Admins can update case files.` },
      { status: 403 }
    )
  }

  let body: any = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 })
  }

  const name = String(body?.name ?? "").trim()
  const url = String(body?.url ?? "").trim()
  if (!name || !url) {
    return NextResponse.json({ success: false, message: "Attachment name and url are required." }, { status: 400 })
  }
  if (name.length > 300 || url.length > 2000) {
    return NextResponse.json({ success: false, message: "Attachment name/url too long." }, { status: 400 })
  }

  await dbConnect()
  const { id } = await params
  const caseFile = await CaseFileModel.findById(id)
  if (!caseFile) return NextResponse.json({ success: false, message: "Case file not found." }, { status: 404 })

  if (body?.expectedRevision !== undefined && body.expectedRevision !== null) {
    const expected = Number(body.expectedRevision)
    if (expected !== caseFile.revision) {
      return NextResponse.json(
        { success: false, message: `Stale revision: expected ${expected}, current is ${caseFile.revision}.`, code: "STALE_REVISION", currentRevision: caseFile.revision },
        { status: 409 }
      )
    }
  }

  const before = snapshotField(caseFile, "attachments")
  const attachment = {
    name,
    url,
    type: String(body?.type ?? "file").slice(0, 100),
    uploadedAt: new Date(),
  }
  ;(caseFile as any).attachments.push(attachment)
  caseFile.revision = (caseFile.revision || 0) + 1
  await caseFile.save()
  const added = (caseFile as any).attachments[(caseFile as any).attachments.length - 1]

  const actor = { id: session.user.id, name: session.user.name, role }
  const reason = typeof body?.reason === "string" ? body.reason : undefined
  await recordFieldChange({
    caseFile,
    field: "attachments",
    oldValue: before,
    newValue: snapshotField(caseFile, "attachments"),
    actor,
    reason,
    revision: caseFile.revision,
  })
  await appendCaseEvent({
    caseFileId: caseFile._id as any,
    patientId: caseFile.patientId,
    type: "case.attachment_added",
    actor,
    facilityId: (caseFile as any).facilityId,
    payload: { attachmentId: String(added._id), name, revision: caseFile.revision, reason },
  })

  return NextResponse.json({ success: true, attachment: added, revision: caseFile.revision })
}
