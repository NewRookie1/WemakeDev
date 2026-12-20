import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import NotificationModel from "@/model/Notification"
import mongoose from "mongoose"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { id } = await params
  const body = await request.json()
  const userId = new mongoose.Types.ObjectId(session.user.id)

  const notification = await NotificationModel.findOneAndUpdate(
    { _id: id, userId },
    { read: body.read ?? true, readAt: body.read ? new Date() : undefined },
    { new: true }
  )

  if (!notification) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, notification })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { id } = await params
  const userId = new mongoose.Types.ObjectId(session.user.id)

  const result = await NotificationModel.findOneAndDelete({ _id: id, userId })

  if (!result) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
