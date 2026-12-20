import NotificationModel from "@/model/Notification"

/**
 * Local in-app notifications for booking/payment events.
 * Creates the terminal bell notification for the recipient user and never
 * throws into the calling request — notification side-effects must not
 * fail a booking or payment.
 */
export async function notifyUser(opts: {
  recipientId?: string | null
  type?: string
  title: string
  message: string
  priority?: string
  facilityId?: string
  relatedId?: string
  payload?: Record<string, unknown>
}): Promise<{ notified: boolean }> {
  if (!opts.recipientId) return { notified: false }
  try {
    await NotificationModel.create({
      userId: opts.recipientId,
      type: opts.type || "appointment",
      title: opts.title,
      message: opts.message,
      priority: opts.priority || "medium",
      relatedId: opts.relatedId || undefined,
      data: { facilityId: opts.facilityId, ...(opts.payload || {}) },
    })
    return { notified: true }
  } catch (err) {
    console.error("[notify] in-app notification failed:", err instanceof Error ? err.message : err)
    return { notified: false }
  }
}
