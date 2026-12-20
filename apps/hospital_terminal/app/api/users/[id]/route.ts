import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    const { id } = await params
    await UserModel.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
