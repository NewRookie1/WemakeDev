import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import PatientModel from "@/model/Patient"
import UserModel from "@/model/User"
import mongoose from "mongoose"
import { hasPermission } from "@/lib/permissions"
import { getSessionFacility, isFacilityScopedUser } from "@/lib/facility-scope"
import { isAutoAssignOn, pickAutoAssignee, nextFreeSlot } from "@/lib/auto-assign"
import { notifyUser } from "@/lib/event-notify"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  const date = searchParams.get("date")
  const doctorId = searchParams.get("doctorId")
  const facilityId = searchParams.get("facilityId")
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const query: Record<string, string | { $gte?: Date; $lte?: Date } | mongoose.Types.ObjectId> = {}

  if (status && status !== "all") {
    query.status = status
  }

  if (date) {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)
    query.dateTime = { $gte: startOfDay, $lte: endOfDay }
  }

  if (doctorId) {
    query.doctorId = new mongoose.Types.ObjectId(doctorId)
  }

  if (facilityId) {
    query.facilityId = facilityId
  } else if (await isFacilityScopedUser(session)) {
    // Lab technicians and clinic (OPD) staff only see their own facility.
    const fac = await getSessionFacility(session)
    if (fac.facilityId) query.facilityId = fac.facilityId
  }

  // Phase C: populate KEPT — dashboard renders apt.patientId.patientId
  // (human-readable code) which only exists via populate. Lean + projection
  // added; pagination defaults to 25 with total.
  const [appointments, total] = await Promise.all([
    AppointmentModel.find(query)
      .sort({ dateTime: 1 })
      .select("-__v")
      .populate("patientId")
      .populate("doctorId")
      .lean()
      .limit(limit)
      .skip(skip),
    AppointmentModel.countDocuments(query),
  ])

  return NextResponse.json({
    success: true,
    appointments,
    total,
    limit,
    skip,
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }
  const role = session.user.role as "admin" | "doctor" | "lab_technician" | "receptionist" | "user"
  if (!hasPermission(role, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to book appointments." }, { status: 403 })
  }

  try {
    await dbConnect()

    const body = await req.json()
    const { patientId, doctorId, dateTime, type, reason, priority } = body
    // Booking fee (Razorpay): number of paise, e.g. ₹500 → 50000. Absent/0 =
    // free visit (legacy behaviour: confirmed immediately, no payment).
    const feeAmountPaise = Number.isInteger(Number(body.feeAmountPaise)) && Number(body.feeAmountPaise) > 0
      ? Number(body.feeAmountPaise)
      : 0

    const patient = await PatientModel.findById(patientId)
    if (!patient) {
      return NextResponse.json(
        { success: false, message: "Patient not found" },
        { status: 404 }
      )
    }

    const sessionFac = await getSessionFacility(session)
    const facilityId = body.facilityId || sessionFac.facilityId || patient.facilityId || "FAC-HOSP-001"

    // Assignee may be a doctor (OPD/clinic) or a lab technician (lab visits).
    // When no assignee is given and the facility has auto-assign ON, the
    // least-loaded staff member (plus next free slot) is picked instead.
    let assignee: { _id: mongoose.Types.ObjectId; name: string } | null = null
    let autoAssigned = false
    let finalDateTime = dateTime ? new Date(dateTime) : null
    if (finalDateTime && Number.isNaN(+finalDateTime)) {
      return NextResponse.json({ success: false, message: "Invalid dateTime." }, { status: 400 })
    }

    if (doctorId) {
      const staff = await UserModel.findById(doctorId)
      if (!staff || (staff.role !== "doctor" && staff.role !== "lab_technician")) {
        return NextResponse.json(
          { success: false, message: "Assignee not found (must be a doctor or lab technician)" },
          { status: 404 }
        )
      }
      assignee = { _id: staff._id as mongoose.Types.ObjectId, name: staff.name }
    } else {
      if (!(await isAutoAssignOn(facilityId))) {
        return NextResponse.json(
          { success: false, message: "Pick a doctor/technician, or turn auto-assign ON for this facility." },
          { status: 400 }
        )
      }
      const picked = await pickAutoAssignee(facilityId, finalDateTime || new Date())
      if (!picked) {
        return NextResponse.json(
          { success: false, message: "Auto-assign is ON but this facility has no doctors or lab technicians." },
          { status: 400 }
        )
      }
      assignee = picked
      autoAssigned = true
      if (!finalDateTime) {
        const slot = await nextFreeSlot(assignee._id, new Date())
        if (!slot) {
          return NextResponse.json({ success: false, message: "No free slot in the next 7 days." }, { status: 400 })
        }
        finalDateTime = slot
      }
    }

    if (!finalDateTime) {
      return NextResponse.json({ success: false, message: "dateTime is required." }, { status: 400 })
    }

    // Patient token queue: next per-facility sequence for the appointment
    // day. Count-based (existing tokens are never renumbered); two bookings
    // in the same instant can share a count, so the board sorts by
    // tokenNumber then createdAt — good enough for OPD display.
    const tokenDate = finalDateTime.toISOString().slice(0, 10)
    const dayStart = new Date(`${tokenDate}T00:00:00.000Z`)
    const dayEnd = new Date(`${tokenDate}T23:59:59.999Z`)
    const tokensToday = await AppointmentModel.countDocuments({
      facilityId,
      tokenDate,
      dateTime: { $gte: dayStart, $lte: dayEnd },
    })

    const needsPayment = feeAmountPaise > 0
    const appointment = await AppointmentModel.create({
      patientId: new mongoose.Types.ObjectId(patientId),
      patientName: patient.name,
      patientPhone: patient.phone,
      facilityId,
      doctorId: new mongoose.Types.ObjectId(assignee!._id),
      doctorName: assignee!.name,
      dateTime: finalDateTime,
      type: type || "consultation",
      reason,
      priority: priority || 4,
      status: needsPayment ? "pending_payment" : "scheduled",
      feeAmountPaise,
      paymentStatus: needsPayment ? "pending" : "not_required",
      tokenNumber: tokensToday + 1,
      tokenDate,
      queueStatus: "waiting",
    })

    // Notify the assigned doctor in-app. Never fails the booking response.
    const tokenLabel = `#${appointment.tokenNumber}`
    await notifyUser({
      recipientId: String(assignee!._id),
      type: "appointment",
      title: needsPayment ? `Payment pending — token ${tokenLabel}` : `New booking — token ${tokenLabel}`,
      message: needsPayment
        ? `${patient.name} booked with ${assignee!.name} (token ${tokenLabel}); ₹${(feeAmountPaise / 100).toFixed(2)} payment awaited.`
        : `${patient.name} booked with ${assignee!.name} (token ${tokenLabel}) for ${finalDateTime.toISOString()}.`,
      facilityId,
      relatedId: String(appointment._id),
      payload: { appointmentId: String(appointment._id), tokenNumber: appointment.tokenNumber },
    })

    return NextResponse.json({
      success: true,
      appointment,
      autoAssigned,
      paymentRequired: needsPayment,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("Appointment creation error:", error)
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}
