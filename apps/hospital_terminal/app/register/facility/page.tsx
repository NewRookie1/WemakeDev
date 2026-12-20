import { redirect } from "next/navigation"

// Canonical facility registration form lives at /register/hospital
// (legacy deep link). /register/facility is the door name used by the
// landing + register hub; forward an optional ?type=hospital|clinic|lab
// preselection (the form validates it).
export default async function RegisterFacilityPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const raw = params.type
  const type = typeof raw === "string" && ["hospital", "clinic", "lab"].includes(raw) ? raw : null
  redirect(type ? `/register/hospital?type=${type}` : "/register/hospital")
}
