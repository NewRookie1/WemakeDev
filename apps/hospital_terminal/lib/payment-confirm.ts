import AppointmentModel from "@/model/Appointment"
import { notifyUser } from "@/lib/event-notify"

/**
 * Single idempotent "payment captured → booking confirmed" transition,
 * shared by the Razorpay checkout verify endpoint and the Razorpay webhook.
 * The conditional update (paymentStatus != "paid") makes duplicate
 * verify+webhook deliveries safe: only the first caller wins and notifies
 * the doctor in-app.
 */
export async function confirmAppointmentPayment(
  appointmentId: string,
  opts: { paymentId: string; method?: string; source: "verify" | "webhook" }
): Promise<{ confirmed: boolean; alreadyPaid: boolean; appointment: any }> {
  // Never resurrect a cancelled/completed booking on a late payment signal.
  const current = await AppointmentModel.findById(appointmentId).lean() as any
  if (!current) return { confirmed: false, alreadyPaid: false, appointment: null }
  if (current.paymentStatus === "paid") return { confirmed: false, alreadyPaid: true, appointment: current }
  if (current.status === "cancelled" || current.status === "completed") {
    return { confirmed: false, alreadyPaid: false, appointment: current }
  }

  const appointment = await AppointmentModel.findOneAndUpdate(
    { _id: appointmentId, paymentStatus: { $ne: "paid" } },
    {
      paymentStatus: "paid",
      paymentId: opts.paymentId,
      paymentMethod: opts.method || undefined,
      paidAt: new Date(),
      status: "scheduled",
      queueStatus: "waiting",
    },
    { new: true }
  )

  if (!appointment) {
    const existing = await AppointmentModel.findById(appointmentId)
    return { confirmed: false, alreadyPaid: existing?.paymentStatus === "paid", appointment: existing }
  }

  await notifyUser({
    recipientId: appointment.doctorId ? String(appointment.doctorId) : null,
    type: "appointment",
    title: `Payment received — token #${appointment.tokenNumber ?? "—"}`,
    message: `${appointment.patientName}'s booking is confirmed (payment ${opts.paymentId}, via ${opts.source}).`,
    facilityId: appointment.facilityId,
    relatedId: String(appointment._id),
    payload: { appointmentId: String(appointment._id), paymentId: opts.paymentId },
  })

  return { confirmed: true, alreadyPaid: false, appointment }
}
