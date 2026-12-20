import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import { hasPermission } from "@/lib/permissions"
import { SECTION_DEFS, patchCaseSection } from "@/lib/case-sections"

// PATCH /api/cases/[id]/[section]
// Independently updateable case-file sections: diagnosis, symptoms, notes,
// allergies, generalInfo, vitals, status. Each section is its own resource —
// updating one never requires sending (or re-validating) the others.
//
// Doctors / Lab Technicians / Admins (cases:write) may edit every section.
// Receptionists (cases:write-general) may edit generalInfo only.
// Body: section fields + optional { expectedRevision, reason }.
// expectedRevision enables optimistic concurrency: a stale writer gets 409.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string; section: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"

  const { id, section } = await params
  if (!SECTION_DEFS[section]) {
    return NextResponse.json(
      { success: false, message: `Unknown section "${section}".`, sections: Object.keys(SECTION_DEFS) },
      { status: 404 }
    )
  }

  const fullWrite = hasPermission(role, "cases:write")
  const generalOnly = !fullWrite && hasPermission(role, "cases:write-general") && section === "generalInfo"
  if (!fullWrite && !generalOnly) {
    return NextResponse.json(
      { success: false, message: `Role '${role}' cannot update the "${section}" section.` },
      { status: 403 }
    )
  }

  let body: any = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 })
  }

  try {
    await dbConnect()
    const result = await patchCaseSection({
      caseId: id,
      section,
      body,
      actor: { id: session.user.id, name: session.user.name, role },
    })
    return NextResponse.json({
      success: true,
      caseFile: result.caseFile,
      revision: result.revision,
      contentHash: result.contentHash,
      possibleDuplicateOf: result.possibleDuplicateOf,
    })
  } catch (error: any) {
    const status = error?.status || 400
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Update failed.",
        code: error?.code,
        currentRevision: error?.currentRevision,
      },
      { status }
    )
  }
}
