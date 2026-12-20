import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import FacilityModel from "@/model/Facility"
import {
  PatientMirror, AppointmentMirror, BedMirror,
  CaseFileMirror, PrescriptionMirror, TestReportMirror,
} from "@/model/Clinical"

async function requireSuper() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "superadmin") {
    return null
  }
  return session
}

function last30Keys(): string[] {
  const keys: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    keys.push(d.toISOString().slice(0, 10))
  }
  return keys
}

function fillSeries(keys: string[], rows: any[]): number[] {
  const map = new Map(rows.map((r: any) => [r._id, r.n]))
  return keys.map((k) => map.get(k) || 0)
}

// Platform-wide business analytics for the superadmin overview:
// totals, 30-day activity series, distributions and per-facility rows.
export async function GET() {
  const session = await requireSuper()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  await dbConnect()

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
  thirtyDaysAgo.setHours(0, 0, 0, 0)

  const dayGroup = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }

  const [
    usersByRole, facilities, patientsTotal, apptsByStatus,
    beds, casesTotal, rxActive, testsByStatus,
    patientSeries, apptSeries, caseSeries,
    patientsByFac, apptsByFac, staffByFac, bedsByFac,
  ] = await Promise.all([
    UserModel.aggregate([{ $group: { _id: "$role", n: { $sum: 1 } } }]),
    FacilityModel.find({}).select("facilityId facilityType basic.name location.city createdAt license.status license.expiresAt").lean(),
    PatientMirror().countDocuments(),
    AppointmentMirror().aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    BedMirror().aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    CaseFileMirror().countDocuments(),
    PrescriptionMirror().countDocuments({ status: "active" }),
    TestReportMirror().aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    PatientMirror().aggregate([{ $match: { createdAt: { $gte: thirtyDaysAgo } } }, { $group: { _id: dayGroup, n: { $sum: 1 } } }]),
    AppointmentMirror().aggregate([{ $match: { createdAt: { $gte: thirtyDaysAgo } } }, { $group: { _id: dayGroup, n: { $sum: 1 } } }]),
    CaseFileMirror().aggregate([{ $match: { createdAt: { $gte: thirtyDaysAgo } } }, { $group: { _id: dayGroup, n: { $sum: 1 } } }]),
    PatientMirror().aggregate([{ $group: { _id: "$facilityId", n: { $sum: 1 } } }]),
    AppointmentMirror().aggregate([
      { $match: { status: { $in: ["scheduled", "rescheduled"] } } },
      { $group: { _id: "$facilityId", n: { $sum: 1 } } },
    ]),
    UserModel.aggregate([{ $group: { _id: "$facilityId", n: { $sum: 1 } } }]),
    BedMirror().aggregate([
      { $group: { _id: "$facilityId", total: { $sum: 1 }, free: { $sum: { $cond: [{ $eq: ["$status", "available"] }, 1, 0] } } } },
    ]),
  ])

  const keys = last30Keys()
  const byType: Record<string, number> = {}
  for (const f of facilities as any[]) {
    const t = f.facilityType || "hospital"
    byType[t] = (byType[t] || 0) + 1
  }
  const pMap = new Map((patientsByFac as any[]).map((r) => [String(r._id || ""), r.n]))
  const aMap = new Map((apptsByFac as any[]).map((r) => [String(r._id || ""), r.n]))
  const sMap = new Map((staffByFac as any[]).map((r) => [String(r._id || ""), r.n]))
  const bMap = new Map((bedsByFac as any[]).map((r) => [String(r._id || ""), r]))

  const perFacility = (facilities as any[]).map((f) => {
    const fid = String(f.facilityId || "")
    const bedsRow: any = bMap.get(fid)
    return {
      facilityId: fid,
      name: f?.basic?.name || fid,
      type: f.facilityType || "hospital",
      city: f?.location?.city || "",
      patients: pMap.get(fid) || 0,
      upcoming: aMap.get(fid) || 0,
      staff: sMap.get(fid) || 0,
      bedsFree: bedsRow?.free || 0,
      bedsTotal: bedsRow?.total || 0,
      licenseStatus: f?.license?.status || "pending",
    }
  }).sort((a, b) => (b.patients + b.upcoming) - (a.patients + a.upcoming))

  const sum = (rows: any[]) => rows.reduce((t, r) => t + (r.n || 0), 0)
  const bedFree = (beds as any[]).find((r) => r._id === "available")?.n || 0
  const bedTotal = sum(beds as any[])

  return NextResponse.json({
    success: true,
    analytics: {
      totals: {
        facilities: (facilities as any[]).length,
        hospitals: byType.hospital || 0,
        clinics: byType.clinic || 0,
        labs: byType.lab || 0,
        users: sum(usersByRole as any[]),
        patients: patientsTotal,
        appointments: sum(apptsByStatus as any[]),
        cases: casesTotal,
        activePrescriptions: rxActive,
        bedsFree: bedFree,
        bedsTotal: bedTotal,
      },
      series: {
        keys,
        patients: fillSeries(keys, patientSeries as any[]),
        appointments: fillSeries(keys, apptSeries as any[]),
        cases: fillSeries(keys, caseSeries as any[]),
      },
      usersByRole: usersByRole,
      facilitiesByType: Object.entries(byType).map(([type, n]) => ({ _id: type, n })),
      appointmentsByStatus: apptsByStatus,
      testsByStatus: testsByStatus,
      beds: { free: bedFree, total: bedTotal },
      perFacility,
    },
  })
}
