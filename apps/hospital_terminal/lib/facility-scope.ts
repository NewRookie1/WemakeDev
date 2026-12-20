import UserModel from "@/model/User"

// Resolve the caller's own facilityId: prefer the session token, fall back
// to the User record (older sessions predate the facility fields).
export async function getSessionFacility(session: any): Promise<{ facilityId?: string; facilityType?: string }> {
  const fromToken = {
    facilityId: (session?.user as any)?.facilityId as string | undefined,
    facilityType: (session?.user as any)?.facilityType as string | undefined,
  }
  if (fromToken.facilityId) return fromToken
  try {
    const me = await UserModel.findById(session?.user?.id).select("facilityId facilityType").lean() as any
    if (me?.facilityId) return { facilityId: String(me.facilityId), facilityType: me.facilityType }
  } catch {
    // ignore — callers treat missing facility as unscoped
  }
  return fromToken
}

// Lab technicians and clinic (OPD) doctors only ever see their own
// facility's appointments. Everyone else keeps the existing global view.
export async function isFacilityScopedUser(session: any): Promise<boolean> {
  const role = session?.user?.role as string
  if (role === "lab_technician") return true
  if (role === "doctor" || role === "receptionist") {
    const fac = await getSessionFacility(session)
    return fac.facilityType === "clinic"
  }
  return false
}
