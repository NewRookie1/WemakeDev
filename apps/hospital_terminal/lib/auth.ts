import { getServerSession as getNextAuthSession } from "next-auth"
import type { Session } from "next-auth"
import { authOptions } from "@/lib/auth-options"

// Dev-only auth bypass: BYPASS_AUTH=true short-circuits every server-side
// session check with a fake admin session. Never active in production builds.
const BYPASS =
  process.env.BYPASS_AUTH === "true" && process.env.NODE_ENV !== "production"

const DEV_SESSION = {
  user: { id: "000000000000000000000001", name: "Dev Admin", email: "dev@localhost", role: "admin", facilityId: "FAC-HOSP-001", facilityType: "hospital" },
  expires: "9999-12-31T23:59:59.999Z",
} as unknown as Session

export async function getServerSession(
  ...args: Parameters<typeof getNextAuthSession>
): Promise<Session | null> {
  if (BYPASS) return DEV_SESSION
  return getNextAuthSession(...args)
}

export async function auth(): Promise<Session | null> {
  if (BYPASS) return DEV_SESSION
  return getNextAuthSession(authOptions)
}

export { authOptions }
