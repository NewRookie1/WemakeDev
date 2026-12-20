import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import { hasPermission } from "@/lib/permissions"
import { notifyUser } from "@/lib/event-notify"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "lab_technician" | "receptionist" | "user"
  if (!hasPermission(role, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to update appointments." }, { status: 403 })
  }
  try {
    await dbConnect()
    const { id } = await params
    const body = await req.json()

    const prev = await AppointmentModel.findById(id).lean() as any
    const appointment = await AppointmentModel.findByIdAndUpdate(id, body, { new: true })

    // Status-change side effects (queue + notifications): cancellation /
    // completion also closes the patient's token-queue entry.
    if (appointment && prev && prev.status !== (appointment as any).status) {
      const newStatus = (appointment as any).status as string
      const queueSync: Record<string, string> = {}
      if (newStatus === "cancelled") queueSync.queueStatus = "cancelled"
      if (newStatus === "completed") queueSync.queueStatus = "completed"
      if (Object.keys(queueSync).length > 0 && (appointment as any).queueStatus !== queueSync.queueStatus) {
        await AppointmentModel.updateOne({ _id: id }, queueSync)
        Object.assign(appointment as any, queueSync)
      }

      const tokenLabel = (appointment as any).tokenNumber ? `token #${(appointment as any).tokenNumber} ` : ""
      await notifyUser({
        recipientId: (appointment as any).doctorId ? String((appointment as any).doctorId) : null,
        type: newStatus === "cancelled" ? "appointment" : "missed_appointment",
        title: `Appointment ${newStatus} — ${tokenLabel}${(appointment as any).patientName || ""}`,
        message: `Appointment for ${(appointment as any).patientName} is now ${newStatus}.`,
        facilityId: (appointment as any).facilityId,
        relatedId: String((appointment as any)._id),
        payload: { appointmentId: String((appointment as any)._id), status: newStatus },
      })
    }

    return NextResponse.json({ success: true, appointment })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
