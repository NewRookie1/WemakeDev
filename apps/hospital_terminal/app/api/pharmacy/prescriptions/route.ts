import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import PrescriptionModel from "@/model/Prescription"

async function requirePharmacy() {
  const session = await getServerSession(authOptions)
  if (!session?.user || !["pharmacist", "admin"].includes((session.user as any).role)) {
    return null
  }
  return session
}

// Prescriptions written by the doctor workflow (shared DB) — newest first.
export async function GET(req: Request) {
  const session = await requirePharmacy()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  await dbConnect()
  const filter: any = status ? { status } : {}
  const [prescriptions, total] = await Promise.all([
    PrescriptionModel.find(filter).sort({ createdAt: -1 }).select("-__v").lean().limit(limit).skip(skip),
    PrescriptionModel.countDocuments(filter),
  ])
  return NextResponse.json({ success: true, prescriptions, total, limit, skip })
}

// Dispense (completed) or void (cancelled) a prescription.
export async function PATCH(req: Request) {
  const session = await requirePharmacy()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const { id, status } = body
  if (!id || !["completed", "cancelled", "active"].includes(status)) {
    return NextResponse.json({ success: false, message: "id + valid status required" }, { status: 400 })
  }
  await dbConnect()
  const updated = await PrescriptionModel.findByIdAndUpdate(id, { status }, { new: true }).lean()
  if (!updated) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 })
  return NextResponse.json({ success: true, prescription: updated })
}
