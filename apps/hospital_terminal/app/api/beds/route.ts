import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import BedModel from "@/model/Bed"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  const ward = searchParams.get("ward")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: Record<string, string> = {}

  if (status) {
    query.status = status
  }

  if (ward) {
    query.ward = ward
  }

  const [beds, total] = await Promise.all([
    BedModel.find(query).sort({ ward: 1, bedNumber: 1 }).select("-__v").lean().limit(limit).skip(skip),
    BedModel.countDocuments(query),
  ])

  return NextResponse.json({
    success: true,
    beds,
    total,
    limit,
    skip,
  })
}
