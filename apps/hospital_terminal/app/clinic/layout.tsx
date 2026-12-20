import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

// Private-clinic (OPD) section: clinic doctors (and admins) only.
// Everything except bed allotment / auto bed assignment lives here or in
// the shared terminal pages; the allocator is blocked separately.
export default async function ClinicLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const facilityType = (session.user as any).facilityType as string | undefined
  const isClinicDoctor = session.user.role === "doctor" && facilityType === "clinic"
  if (session.user.role !== "admin" && !isClinicDoctor) {
    redirect("/dashboard")
  }

  return (
    <div className="mc-shell">
      <Sidebar role={session.user.role} facilityType={facilityType} />
      <main className="mc-main">
        {children}
      </main>
    </div>
  )
}
