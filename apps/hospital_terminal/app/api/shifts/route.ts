import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import ShiftModel from "@/model/Shift"
import mongoose from "mongoose"

export async function GET(req: Request) {
  await dbConnect()
  
  const { searchParams } = new URL(req.url)
  const doctorId = searchParams.get("doctorId")
  const date = searchParams.get("date")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: any = {}
  if (doctorId) query.doctorId = new mongoose.Types.ObjectId(doctorId)
  if (date) query.date = new Date(date)

  const [shifts, total] = await Promise.all([
    ShiftModel.find(query).sort({ date: 1 }).select("-__v").lean().limit(limit).skip(skip),
    ShiftModel.countDocuments(query),
  ])
  return NextResponse.json({ success: true, shifts, total, limit, skip })
}

export async function POST(req: Request) {
  try {
    await dbConnect()
    const body = await req.json()

    const shift = await ShiftModel.create({
      ...body,
      doctorId: new mongoose.Types.ObjectId(body.doctorId),
      date: new Date(body.date),
      status: "scheduled"
    })

    return NextResponse.json({ success: true, shift })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error creating shift" }, { status: 500 })
  }
}
