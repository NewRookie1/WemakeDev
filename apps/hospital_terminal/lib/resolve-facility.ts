import mongoose from "mongoose"
import FacilityLookupModel from "@/model/Facility"
import UserModel from "@/model/User"

export interface ResolvedFacility {
  facilityId: string
  facilityName: string
  facilityType?: string
}

// Resolve the diagnosing facility for a newly created clinical record.
// Priority: explicit body values -> author's own facility -> stored default.
export async function resolveFacilityForWrite(
  bodyFacilityId?: unknown,
  bodyFacilityName?: unknown,
  bodyFacilityType?: unknown,
  authorUserId?: unknown
): Promise<ResolvedFacility> {
  let facilityId = typeof bodyFacilityId === "string" && bodyFacilityId.trim()
    ? bodyFacilityId.trim()
    : ""
  let facilityName = typeof bodyFacilityName === "string" && bodyFacilityName.trim()
    ? bodyFacilityName.trim()
    : ""
  let facilityType = typeof bodyFacilityType === "string" && bodyFacilityType.trim()
    ? bodyFacilityType.trim()
    : ""

  // Fall back to the author's own facility (doctor / admin who is logged in).
  if ((!facilityId || !facilityName) && authorUserId && mongoose.Types.ObjectId.isValid(String(authorUserId))) {
    try {
      const author = await UserModel.findById(String(authorUserId))
        .select("facilityId facilityType")
        .lean() as any
      if (author?.facilityId && !facilityId) facilityId = String(author.facilityId)
      if (author?.facilityType && !facilityType) facilityType = String(author.facilityType)
    } catch {
      // ignore — fall through to defaults
    }
  }

  if (!facilityId) facilityId = "FAC-HOSP-001"

  // Look up the canonical hospital / clinic name from the shared registry.
  if (!facilityName) {
    try {
      const fac = await FacilityLookupModel.findOne({ facilityId }).lean() as any
      if (fac?.basic?.name) facilityName = String(fac.basic.name)
      else if (fac?.name) facilityName = String(fac.name)
      if (!facilityType && fac?.facilityType) facilityType = String(fac.facilityType)
    } catch {
      // ignore
    }
  }

  if (!facilityName) facilityName = facilityId === "FAC-HOSP-001" ? "Swasthara Hospital" : facilityId

  return { facilityId, facilityName, facilityType: facilityType || undefined }
}
