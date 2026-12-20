import mongoose from "mongoose"
import UserModel from "@/model/User"
import AppointmentModel from "@/model/Appointment"
import FacilitySettingModel from "@/model/FacilitySetting"

export const SLOT_START_HOUR = 9
export const SLOT_END_HOUR = 17
export const SLOT_MINUTES = 30

function dayBounds(d: Date) {
  const start = new Date(d)
  start.setHours(0, 0, 0, 0)
  const end = new Date(d)
  end.setHours(23, 59, 59, 999)
  return { start, end }
}

export async function isAutoAssignOn(facilityId: string): Promise<boolean> {
  const s = await FacilitySettingModel.findOne({ facilityId }).select("autoAssignAppointments").lean() as any
  return s?.autoAssignAppointments === true
}

// Least-loaded doctor / lab technician of a facility for a given day
// (fewest scheduled/rescheduled appointments). Returns null when the
// facility has no bookable staff.
export async function pickAutoAssignee(facilityId: string, day: Date): Promise<{ _id: mongoose.Types.ObjectId; name: string } | null> {
  const staff = await UserModel.find({
    facilityId,
    role: { $in: ["doctor", "lab_technician"] },
  }).select("_id name").lean() as any[]
  if (staff.length === 0) return null

  const { start, end } = dayBounds(day)
  const counts = await AppointmentModel.aggregate([
    {
      $match: {
        doctorId: { $in: staff.map((s) => s._id) },
        dateTime: { $gte: start, $lte: end },
        status: { $in: ["scheduled", "rescheduled"] },
      },
    },
    { $group: { _id: "$doctorId", n: { $sum: 1 } } },
  ])
  const load = new Map<string, number>(counts.map((c: any) => [String(c._id), c.n]))
  const sorted = [...staff].sort((a, b) => (load.get(String(a._id)) || 0) - (load.get(String(b._id)) || 0))
  return sorted[0]
}

// Next free 30-min slot for an assignee, from `from` onwards (09:00–17:00,
// up to 7 days out). Returns null when nothing is free.
export async function nextFreeSlot(assigneeId: mongoose.Types.ObjectId, from: Date): Promise<Date | null> {
  const cursor = new Date(from)
  cursor.setSeconds(0, 0)
  const remainder = cursor.getMinutes() % SLOT_MINUTES
  if (remainder !== 0) cursor.setMinutes(cursor.getMinutes() + (SLOT_MINUTES - remainder))
  if (cursor.getHours() < SLOT_START_HOUR) cursor.setHours(SLOT_START_HOUR, 0, 0, 0)

  for (let day = 0; day < 7; day++) {
    const probe = new Date(cursor)
    probe.setDate(cursor.getDate() + day)
    if (day > 0) probe.setHours(SLOT_START_HOUR, 0, 0, 0)
    for (let h = probe.getHours(); h < SLOT_END_HOUR; h++) {
      for (const m of [0, 30]) {
        if (day === 0 && (h < cursor.getHours() || (h === cursor.getHours() && m < cursor.getMinutes()))) continue
        const slot = new Date(probe)
        slot.setHours(h, m, 0, 0)
        if (slot < from) continue
        const clash = await AppointmentModel.findOne({
          doctorId: assigneeId,
          dateTime: slot,
          status: { $in: ["scheduled", "rescheduled"] },
        }).select("_id")
        if (!clash) return slot
      }
    }
  }
  return null
}
