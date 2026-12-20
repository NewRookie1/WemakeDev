import mongoose from "mongoose"

export type NotificationType = 
  | "appointment"
  | "bed_allocation"
  | "transfer"
  | "prescription"
  | "test_report"
  | "missed_appointment"
  | "shift_change"
  | "system"

export type NotificationPriority = "low" | "medium" | "high" | "urgent"

export interface INotification extends mongoose.Document {
  userId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  type: NotificationType
  title: string
  message: string
  priority: NotificationPriority
  read: boolean
  readAt?: Date
  relatedId?: {
    type: mongoose.Schema.Types.ObjectId
    refPath?: string
  }
  data?: Record<string, any>
  createdAt: Date
}

const NotificationSchema = new mongoose.Schema<INotification>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "appointment",
        "bed_allocation",
        "transfer",
        "prescription",
        "test_report",
        "missed_appointment",
        "shift_change",
        "system",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    read: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      auto: false,
    },
    data: mongoose.Schema.Types.Mixed,
  },
  {
    timestamps: true,
  }
)

NotificationSchema.index({ userId: 1, read: 1 })
NotificationSchema.index({ createdAt: -1 })
// Phase C: per-user recency sort.
NotificationSchema.index({ userId: 1, createdAt: -1 })

const NotificationModel =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema)

export default NotificationModel
