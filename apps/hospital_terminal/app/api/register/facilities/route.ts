import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"

// Public: list facilities for the doctor registration dropdown.
export async function GET(req: Request) {
  await dbConnect()
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  const q = { facilityType: { $in: ["hospital", "clinic", "lab"] } }
  const [rows, total] = await Promise.all([
    UserModel.find(q)
      .select("name facilityType facilityId -__v")
      .sort({ name: 1 })
      .lean()
      .limit(limit)
      .skip(skip),
    UserModel.countDocuments(q),
  ])
  return NextResponse.json({
    success: true,
    facilities: rows.map((f: any) => ({
      name: f.name,
      type: f.facilityType,
      facilityId: f.facilityId,
    })),
    total,
    limit,
    skip,
  })
}
