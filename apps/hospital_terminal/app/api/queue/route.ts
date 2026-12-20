import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import AppointmentModel from "@/model/Appointment"
import { hasPermission } from "@/lib/permissions"
import { getSessionFacility, isFacilityScopedUser } from "@/lib/facility-scope"

/**
 * Patient token queue (OPD) — board + transitions for one facility/day.
 *
 * GET  /api/queue?facilityId=&date=YYYY-MM-DD&doctorId=
 *      Staff (appointments:read) get patient names; a logged-out waiting
 *      room display would only get token numbers/status (proxy requires a
 *      session for /api/*, so in practice the board is staff/TV-with-login).
 * PUT  /api/queue  { action: "call-next", facilityId, date, doctorId? }
 *      { action: "start"|"complete"|"skip"|"requeue", appointmentId }
 *
 * Tokens are assigned at booking creation (per-facility daily sequence).
 * Unpaid (pending_payment) bookings hold a token but are NOT callable
 * until paid — they are listed separately as `awaitingPayment`.
 */

function dayRange(date: string) {
  return {
    start: new Date(`${date}T00:00:00.000Z`),
    end: new Date(`${date}T23:59:59.999Z`),
  }
}

function isDateString(v: string | null): v is string {
  return !!v && /^\d{4}-\d{2}-\d{2}$/.test(v)
}

export async function GET(req: Request) {
  const session = await auth()
  const { searchParams } = new URL(req.url)
  const date = isDateString(searchParams.get("date")) ? (searchParams.get("date") as string) : new Date().toISOString().slice(0, 10)
  const doctorId = searchParams.get("doctorId") || undefined

  let facilityId = searchParams.get("facilityId") || undefined
  if (session?.user && !facilityId && (await isFacilityScopedUser(session))) {
    facilityId = (await getSessionFacility(session)).facilityId
  }
  if (!facilityId) {
    return NextResponse.json(
      { success: false, message: "facilityId is required (or use a facility-scoped login)." },
      { status: 400 }
    )
  }

  try {
    await dbConnect()
    const { start, end } = dayRange(date)
    const base: Record<string, unknown> = {
      facilityId,
      $or: [{ tokenDate: date }, { tokenDate: { $exists: false }, dateTime: { $gte: start, $lte: end } }],
    }
    if (doctorId) base.doctorId = doctorId

    const appointments = await AppointmentModel.find({
      ...base,
      status: { $in: ["scheduled", "rescheduled", "pending_payment", "completed"] },
    })
      .sort({ tokenNumber: 1, createdAt: 1 })
      .select("patientName doctorName dateTime status queueStatus tokenNumber tokenDate paymentStatus feeAmountPaise type priority")
      .lean()

    const isStaff = !!session?.user && hasPermission(session.user.role as any, "appointments:read")
    const shape = (a: any) =>
      isStaff
        ? a
        : {
            _id: a._id,
            tokenNumber: a.tokenNumber ?? null,
            tokenDate: a.tokenDate,
            status: a.status,
            queueStatus: a.queueStatus,
            dateTime: a.dateTime,
            type: a.type,
          }

    const active = appointments.filter((a: any) => a.status === "scheduled" || a.status === "rescheduled")
    const nowServing = active.find((a: any) => a.queueStatus === "in-consultation") || null
    const waiting = active.filter((a: any) => a.queueStatus === "waiting" || !a.queueStatus)
    const awaitingPayment = appointments.filter((a: any) => a.status === "pending_payment")
    const completedToday = appointments.filter((a: any) => a.status === "completed").length

    return NextResponse.json({
      success: true,
      facilityId,
      date,
      nowServing: nowServing ? shape(nowServing) : null,
      nextToken: waiting[0]?.tokenNumber ?? null,
      waitingCount: waiting.length,
      completedToday,
      queue: active.map(shape),
      awaitingPayment: awaitingPayment.map(shape),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Queue load failed"
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.role as any, "appointments:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to move the queue." }, { status: 403 })
  }

  try {
    await dbConnect()
    const body = await req.json().catch(() => ({}))
    const action: string = body.action

    if (action === "call-next") {
      const date = isDateString(body.date) ? body.date : new Date().toISOString().slice(0, 10)
      let facilityId: string | undefined = body.facilityId
      if (!facilityId && (await isFacilityScopedUser(session))) {
        facilityId = (await getSessionFacility(session)).facilityId
      }
      if (!facilityId) return NextResponse.json({ success: false, message: "facilityId is required." }, { status: 400 })

      const filter: Record<string, unknown> = {
        facilityId,
        $or: [{ tokenDate: date }, { tokenDate: { $exists: false }, dateTime: { $gte: dayRange(date).start, $lte: dayRange(date).end } }],
      }
      if (body.doctorId) filter.doctorId = body.doctorId

      // Finish whoever is currently with the doctor, then call the next token.
      await AppointmentModel.updateMany(
        { ...filter, queueStatus: "in-consultation", status: { $in: ["scheduled", "rescheduled"] } },
        { queueStatus: "completed", status: "completed" }
      )
      const next = await AppointmentModel.findOne({
        ...filter,
        status: { $in: ["scheduled", "rescheduled"] },
        queueStatus: "waiting",
      }).sort({ tokenNumber: 1, createdAt: 1 })
      if (!next) {
        return NextResponse.json({ success: true, called: null, message: "No patients waiting." })
      }
      next.queueStatus = "in-consultation"
      await next.save()

      return NextResponse.json({ success: true, called: next })
    }

    const transitions: Record<string, { from: string[]; set: Record<string, string> }> = {
      start: { from: ["waiting"], set: { queueStatus: "in-consultation" } },
      complete: { from: ["waiting", "in-consultation"], set: { queueStatus: "completed", status: "completed" } },
      skip: { from: ["waiting"], set: { queueStatus: "skipped" } },
      requeue: { from: ["skipped"], set: { queueStatus: "waiting" } },
    }
    const t = transitions[action]
    if (!t || !body.appointmentId) {
      return NextResponse.json(
        { success: false, message: 'action must be "call-next" or one of start/complete/skip/requeue with appointmentId.' },
        { status: 400 }
      )
    }
    const updated = await AppointmentModel.findOneAndUpdate(
      { _id: body.appointmentId, queueStatus: { $in: t.from }, status: { $in: ["scheduled", "rescheduled"] } },
      t.set,
      { new: true }
    )
    if (!updated) {
      return NextResponse.json({ success: false, message: "Appointment is not in a queue state that allows this action." }, { status: 409 })
    }
    return NextResponse.json({ success: true, appointment: updated })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Queue update failed"
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
