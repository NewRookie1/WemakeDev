import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { homeForRole } from "@/lib/route-home"

// Facility entry / router:
//   logged in  -> that user's own panel (lib/route-home.ts)
//   logged out -> the facility login page
export default async function FacilityRouterPage() {
  let session: Awaited<ReturnType<typeof auth>> = null
  try {
    session = await auth()
  } catch {
    session = null
  }

  if (session?.user) {
    redirect(homeForRole(session.user.role, session.user.facilityType))
  }
  redirect("/facility/login")
}
