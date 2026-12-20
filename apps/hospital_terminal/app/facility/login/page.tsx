import { redirect } from "next/navigation"

// Canonical facility login lives at /login (NextAuth signIn page, existing
// MPIN boxes + role routing). /facility/login is the public door from the
// landing page; forward everything (including ?type= / ?callbackUrl= /
// referral params) untouched.
export default async function FacilityLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((v) => qs.append(key, v))
    else if (typeof value === "string") qs.set(key, value)
  }
  const suffix = qs.toString()
  redirect(suffix ? `/login?${suffix}` : "/login")
}
