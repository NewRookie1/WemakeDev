import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import { hasPermission } from "@/lib/permissions"
import { createRazorpayOrder, razorpayConfigured, razorpayKeyId } from "@/lib/razorpay"

/**
 * POST /api/appointments/:id/payment/order
 * Create a Razorpay order for a pending_payment booking. Staff-triggered
 * (receptionist desk / appointment UI): the response carries everything
 * the browser checkout needs (keyId + order). Payment APIs require
 * RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET on the server.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  const role = session.user.role as any
  if (!hasPermission(role, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to collect payments." }, { status: 403 })
  }
  if (!razorpayConfigured) {
    return NextResponse.json(
      { success: false, code: "payment_not_configured", message: "Razorpay keys are not configured on the server." },
      { status: 503 }
    )
  }

  try {
    await dbConnect()
    const { id } = await params
    const appointment = await AppointmentModel.findById(id)
    if (!appointment) return NextResponse.json({ success: false, message: "Appointment not found" }, { status: 404 })
    if (!appointment.feeAmountPaise || appointment.feeAmountPaise <= 0) {
      return NextResponse.json({ success: false, message: "This booking has no fee (payment not required)." }, { status: 400 })
    }
    if (appointment.paymentStatus === "paid") {
      return NextResponse.json({ success: true, alreadyPaid: true, appointment })
    }
    if (appointment.status === "cancelled" || appointment.status === "completed") {
      return NextResponse.json({ success: false, message: `Cannot take payment for a ${appointment.status} appointment.` }, { status: 409 })
    }

    const order = await createRazorpayOrder({
      amountPaise: appointment.feeAmountPaise,
      receipt: `appt_${appointment._id}`,
      notes: {
        appointmentId: String(appointment._id),
        facilityId: String(appointment.facilityId),
        patientId: String(appointment.patientId),
      },
    })

    appointment.paymentOrderId = order.id
    appointment.paymentStatus = "pending"
    if (appointment.status !== "pending_payment") appointment.status = "pending_payment"
    await appointment.save()

    return NextResponse.json({
      success: true,
      keyId: razorpayKeyId,
      order: { id: order.id, amount: order.amount, currency: order.currency },
      appointmentId: String(appointment._id),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create payment order"
    console.error("Payment order error:", error)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
