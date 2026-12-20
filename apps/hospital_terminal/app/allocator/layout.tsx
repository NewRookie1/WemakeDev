import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

// Bed allotment + auto bed assignment stay hospital-only: clinic facilities
// and lab technicians are redirected away (they manage appointments only).
export default async function AllocatorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const facilityType = (session.user as any).facilityType as string | undefined
  if (session.user.role === "lab_technician" || facilityType === "clinic" || facilityType === "lab") {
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
