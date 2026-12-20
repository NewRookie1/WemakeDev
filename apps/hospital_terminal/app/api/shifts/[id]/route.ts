import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import ShiftModel from "@/model/Shift"

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    const { id } = await params
    await ShiftModel.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
