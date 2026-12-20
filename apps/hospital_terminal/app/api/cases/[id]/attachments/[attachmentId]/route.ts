import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import CaseFileModel from "@/model/CaseFile"
import { hasPermission } from "@/lib/permissions"
import { recordFieldChange, snapshotField } from "@/lib/case-sections"
import { appendCaseEvent } from "@/lib/case-events"

// DELETE /api/cases/[id]/attachments/[attachmentId] — remove one attachment.
// Removal is recorded in the updateable field audit + immutable event log;
// the event payload retains the removed file's name for traceability.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string; attachmentId: string }> }) {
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

  await dbConnect()
  const { id, attachmentId } = await params
  const caseFile = await CaseFileModel.findById(id)
  if (!caseFile) return NextResponse.json({ success: false, message: "Case file not found." }, { status: 404 })

  const target = ((caseFile as any).attachments || []).find((a: any) => String(a._id) === String(attachmentId))
  if (!target) return NextResponse.json({ success: false, message: "Attachment not found." }, { status: 404 })

  const before = snapshotField(caseFile, "attachments")
  ;(caseFile as any).attachments.pull({ _id: (target as any)._id })
  caseFile.revision = (caseFile.revision || 0) + 1
  await caseFile.save()

  const actor = { id: session.user.id, name: session.user.name, role }
  await recordFieldChange({
    caseFile,
    field: "attachments",
    oldValue: before,
    newValue: snapshotField(caseFile, "attachments"),
    actor,
    revision: caseFile.revision,
  })
  await appendCaseEvent({
    caseFileId: caseFile._id as any,
    patientId: caseFile.patientId,
    type: "case.attachment_removed",
    actor,
    facilityId: (caseFile as any).facilityId,
    payload: { attachmentId: String(attachmentId), name: (target as any).name, revision: caseFile.revision },
  })

  return NextResponse.json({ success: true, revision: caseFile.revision })
}
