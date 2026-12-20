import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import TestReportModel from "@/model/TestReport"
import { hasPermission } from "@/lib/permissions"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  // View-only roles (patient/user) cannot change test reports.
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  if (!hasPermission(role, "testReports:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to update test reports." }, { status: 403 })
  }
  try {
    await dbConnect()
    const { id } = await params
    const body = await req.json()
    const update: any = {}

    // Result values / notes can be refined while the report is open.
    if (body.results !== undefined) {
      if (!Array.isArray(body.results)) {
        return NextResponse.json({ success: false, message: "results must be an array." }, { status: 400 })
      }
      update.results = body.results.slice(0, 100).map((r: any) => ({
        parameter: String(r?.parameter || "").slice(0, 200),
        value: String(r?.value || "").slice(0, 200),
        unit: String(r?.unit || "").slice(0, 50),
        referenceRange: String(r?.referenceRange || "").slice(0, 100),
        status: ["normal", "abnormal", "critical"].includes(r?.status) ? r.status : undefined,
      }))
    }
    if (body.notes !== undefined) update.notes = String(body.notes || "").slice(0, 5000)

    // Scanned paper reports (graphs/diagrams as filed by the lab).
    if (body.attachmentsToAdd !== undefined) {
      if (!Array.isArray(body.attachmentsToAdd)) {
        return NextResponse.json({ success: false, message: "attachmentsToAdd must be an array." }, { status: 400 })
      }
      const existing = await TestReportModel.findById(id).select("attachments")
      const current = (existing as any)?.attachments?.length || 0
      if (current + body.attachmentsToAdd.length > 5) {
        return NextResponse.json({ success: false, message: "Max 5 scans per report." }, { status: 400 })
      }
      const clean = []
      for (const a of body.attachmentsToAdd) {
        const url = String(a?.url || "")
        if (!url) continue
        if (url.length > 4_200_000) {
          return NextResponse.json({ success: false, message: `"${a?.name || "scan"}" is too large (max ~3 MB).` }, { status: 400 })
        }
        if (!/^(data:(image|application)\/|https?:\/\/)/.test(url)) {
          return NextResponse.json({ success: false, message: `"${a?.name || "scan"}" must be an image/PDF upload or an http(s) link.` }, { status: 400 })
        }
        clean.push({
          name: String(a?.name || "scan").slice(0, 200),
          url,
          type: String(a?.type || "application/octet-stream").slice(0, 100),
        })
      }
      update.$push = { attachments: { $each: clean } }
    }

    if (body.status) {
      update.status = body.status
      if (body.status === "completed") {
        update.reportDate = new Date()
      }
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ success: false, message: "Nothing to update." }, { status: 400 })
    }
    const report = await TestReportModel.findByIdAndUpdate(id, update, { new: true })

    return NextResponse.json({ success: true, testReport: report })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
