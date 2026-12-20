import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import { verifyWebhookSignature } from "@/lib/razorpay"
import { confirmAppointmentPayment } from "@/lib/payment-confirm"

/**
 * POST /api/payments/webhook — Razorpay webhook (server-to-server, no
 * session auth: authenticity is the HMAC signature over the RAW body with
 * RAZORPAY_WEBHOOK_SECRET; proxy.ts exempts /api/payments for this route).
 *
 * Events: order.paid / payment.captured → confirm booking (idempotent);
 * payment.failed → mark pending payment failed + queue event.
 * Return 500 on transient DB errors so Razorpay retries — Razorpay's
 * retry policy handles redelivery; repeated failure surfaces in logs.
 * Configure URL in Razorpay Dashboard: https://app.<domain>/api/payments/webhook
 */
export async function POST(req: Request) {
  const rawBody = await req.text()
  const signature = req.headers.get("x-razorpay-signature")
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 401 })
  }

  let event: any
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 })
  }

  try {
    await dbConnect()
    const type: string = event?.event || ""
    const paymentEntity = event?.payload?.payment?.entity
    const orderEntity = event?.payload?.order?.entity
    const orderId: string | undefined = paymentEntity?.order_id || orderEntity?.id
    const paymentId: string | undefined = paymentEntity?.id || orderEntity?.payment_id

    if (!orderId) return NextResponse.json({ success: true, received: true, ignored: type })

    const appointment = await AppointmentModel.findOne({ paymentOrderId: orderId })
    if (!appointment) {
      // Not one of ours (e.g. dashboard test) — acknowledge to stop retries.
      console.warn(`[razorpay-webhook] unknown order ${orderId} (${type}) — acknowledged`)
      return NextResponse.json({ success: true, received: true, ignored: type })
    }

    if (type === "order.paid" || type === "payment.captured") {
      if (paymentId) {
        await confirmAppointmentPayment(String(appointment._id), {
          paymentId,
          method: paymentEntity?.method,
          source: "webhook",
        })
      }
    } else if (type === "payment.failed") {
      await AppointmentModel.updateOne(
        { _id: appointment._id, paymentStatus: "pending" },
        { paymentStatus: "failed" }
      )
    }

    return NextResponse.json({ success: true, received: true })
  } catch (error) {
    console.error("Razorpay webhook error (returning 500 for retry):", error)
    return NextResponse.json({ success: false, message: "Webhook processing failed" }, { status: 500 })
  }
}
