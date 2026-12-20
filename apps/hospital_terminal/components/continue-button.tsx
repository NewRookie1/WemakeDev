"use client"

import { useSession } from "next-auth/react"
import { ArrowRight } from "lucide-react"
import { homeForRole } from "@/lib/route-home"
import { MagneticButton } from "@/components/magnetic-button"

// The landing page (/) is statically prerendered and edge-cached (that is the
// point: it is the most-hit page and must not re-render in the origin per
// visit). Reading the session there with auth() would bake session=null into
// the cached HTML, so the "Continue to my panel" button would disappear for
// exactly the users it is for. Resolve the session client-side instead: the
// shell stays cacheable, and this hydrates with the real session.
export function ContinueButton() {
  const { data: session } = useSession()
  const user = session?.user
  if (!user) return null

  const role = user.role as string | undefined
  const facilityType = (user as { facilityType?: string }).facilityType
  const myHome = homeForRole(role, facilityType)
  if (!myHome) return null

  return (
    <MagneticButton
      href={myHome}
      className="magnetic-btn--header"
      aria-label="Continue to my panel"
    >
      Continue to my panel
      <ArrowRight size={17} aria-hidden="true" />
    </MagneticButton>
  )
}
