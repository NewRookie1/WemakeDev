import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import { hasPermission } from "@/lib/permissions"
import { verifyCheckoutSignature } from "@/lib/razorpay"
import { confirmAppointmentPayment } from "@/lib/payment-confirm"

/**
 * POST /api/appointments/:id/payment/verify
 * Razorpay checkout callback: { razorpay_order_id, razorpay_payment_id,
 * razorpay_signature }. Signature = HMAC(order|payment, key_secret).
 * On success the booking is confirmed idempotently (webhook may also
 * deliver the same payment — confirmAppointmentPayment dedupes).
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.role as any, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to verify payments." }, { status: 403 })
  }

  try {
    await dbConnect()
    const { id } = await params
    const body = await req.json().catch(() => ({}))
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body
    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ success: false, message: "razorpay_order_id, razorpay_payment_id and razorpay_signature are required." }, { status: 400 })
    }

    const appointment = await AppointmentModel.findById(id)
    if (!appointment) return NextResponse.json({ success: false, message: "Appointment not found" }, { status: 404 })
    if (appointment.paymentOrderId && appointment.paymentOrderId !== orderId) {
      return NextResponse.json({ success: false, message: "Order does not belong to this appointment." }, { status: 400 })
    }
    if (!verifyCheckoutSignature(orderId, paymentId, signature)) {
      return NextResponse.json({ success: false, message: "Payment signature verification failed." }, { status: 400 })
    }

    const result = await confirmAppointmentPayment(id, { paymentId, source: "verify" })
    return NextResponse.json({
      success: true,
      alreadyPaid: result.alreadyPaid,
      appointment: result.appointment,
      receiptPaymentId: paymentId,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment verification failed"
    console.error("Payment verify error:", error)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
