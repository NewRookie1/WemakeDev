import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import FacilityLookupModel from "@/model/Facility"
import UserModel from "@/model/User"
import CaseFileModel from "@/model/CaseFile"
import PrescriptionModel from "@/model/Prescription"
import TestReportModel from "@/model/TestReport"

// GET /api/facilities
// Returns every known hospital / clinic / lab so the case-file generator can
// let doctors filter printable records by source facility.
// Phase C: paginated (default 25, max 200) with total.
// NOTE: force-dynamic (not revalidate) — this handler queries MongoDB, so it
// must not be prerendered at build time (builds must not need a live DB).
export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  await dbConnect()
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)

  const byId = new Map<string, { facilityId: string; name: string; type?: string }>()

  // 1. Canonical facility registry (written by the Register app).
  try {
    const facilities = await FacilityLookupModel.find({}).lean()
    for (const f of facilities as any[]) {
      const id = String(f.facilityId || "")
      if (!id) continue
      const name =
        f?.basic?.name ||
        f?.name ||
        id
      byId.set(id, {
        facilityId: id,
        name: String(name),
        type: String(f.facilityType || "hospital"),
      })
    }
  } catch {
    // facilities collection may not exist yet — fall through to other sources.
  }

  // 2. Facility admin / staff users (carry facilityId + facilityType).
  try {
    const users = await UserModel.find({
      facilityId: { $exists: true, $ne: null },
    })
      .select("name facilityId facilityType role")
      .lean()
    for (const u of users as any[]) {
      const id = String(u.facilityId || "")
      if (!id || byId.has(id)) continue
      // Staff user names are person names, so only use them as a last resort
      // label; the real hospital name comes from the Facility registry above
      // or from stored record facilityNames below.
      byId.set(id, {
        facilityId: id,
        name: String(id),
        type: String(u.facilityType || "hospital"),
      })
    }
  } catch {
    // ignore
  }

  // 3. Facilities already stamped on clinical records (covers legacy data,
  // multi-hospital diagnoses and records created before the registry existed).
  try {
    const [caseFacs, rxFacs, labFacs] = await Promise.all([
      CaseFileModel.aggregate([
        { $group: { _id: "$facilityId", name: { $first: "$facilityName" }, type: { $first: "$facilityType" } } },
      ]),
      PrescriptionModel.aggregate([
        { $group: { _id: "$facilityId", name: { $first: "$facilityName" }, type: { $first: "$facilityType" } } },
      ]),
      TestReportModel.aggregate([
        { $group: { _id: "$facilityId", name: { $first: "$facilityName" }, type: { $first: "$facilityType" } } },
      ]),
    ])
    for (const row of [...caseFacs, ...rxFacs, ...labFacs] as any[]) {
      const id = String(row._id || "")
      if (!id) continue
      const existing = byId.get(id)
      const recordName = row.name ? String(row.name) : ""
      if (existing) {
        // Prefer a real stored name over a raw id placeholder.
        if ((!existing.name || existing.name === id) && recordName) {
          byId.set(id, { ...existing, name: recordName })
        }
      } else {
        byId.set(id, {
          facilityId: id,
          name: recordName || id,
          type: row.type ? String(row.type) : undefined,
        })
      }
    }
  } catch {
    // ignore
  }

  // 4. Legacy default so single-hospital deployments still resolve.
  if (!byId.has("FAC-HOSP-001")) {
    byId.set("FAC-HOSP-001", {
      facilityId: "FAC-HOSP-001",
      name: "Swasthara Hospital",
      type: "hospital",
    })
  } else if (byId.get("FAC-HOSP-001")?.name === "FAC-HOSP-001") {
    byId.set("FAC-HOSP-001", {
      facilityId: "FAC-HOSP-001",
      name: "Swasthara Hospital",
      type: "hospital",
    })
  }

  const facilities = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  const total = facilities.length

  return NextResponse.json({ success: true, facilities: facilities.slice(skip, skip + limit), total, limit, skip })
}
