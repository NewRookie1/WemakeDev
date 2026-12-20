import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import NotificationModel from "@/model/Notification"
import mongoose from "mongoose"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { searchParams } = new URL(req.url)
  const all = searchParams.get("all") === "true"
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  const role = session.user.role as string

  const query: Record<string, any> = {}
  if (!all || (role !== "admin" && role !== "receptionist")) {
    query.userId = new mongoose.Types.ObjectId(session.user.id)
  }

  const [notifications, unreadCount, total] = await Promise.all([
    NotificationModel.find(query).sort({ createdAt: -1 }).select("-__v").lean().limit(limit).skip(skip),
    NotificationModel.countDocuments({ ...query, read: false }),
    NotificationModel.countDocuments(query),
  ])

  return NextResponse.json({ success: true, notifications, unreadCount, total, limit, skip })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const body = await request.json()
  const { recipientId, type, title, message, priority } = body

  if (!recipientId || !message) {
    return NextResponse.json(
      { success: false, message: "recipientId and message are required" },
      { status: 400 }
    )
  }

  const notification = await NotificationModel.create({
    userId: recipientId,
    type: type || "system",
    title: title || type || "Notification",
    message,
    priority: priority || "medium",
  })

  return NextResponse.json({ success: true, notification })
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const body = await request.json()
  const { action, notificationId } = body
  const userId = new mongoose.Types.ObjectId(session.user.id)

  if (action === "markAllRead") {
    await NotificationModel.updateMany(
      { userId, read: false },
      { read: true, readAt: new Date() }
    )
  } else if (action === "markRead" && notificationId) {
    // IDOR fix: previously updated any notification by ID regardless of owner.
    // Now scoped so a user can only mark their own notifications read.
    await NotificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true, readAt: new Date() }
    )
  }

  return NextResponse.json({ success: true })
}
