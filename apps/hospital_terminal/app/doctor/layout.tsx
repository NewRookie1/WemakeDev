import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

// Matches the middleware /doctor gate: doctors, admins, lab technicians,
// receptionists and patients all have scoped pages under here.
const ALLOWED = ["doctor", "admin", "lab_technician", "receptionist", "patient"]

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  if (!ALLOWED.includes(session.user.role)) {
    redirect("/dashboard")
  }

  return (
    <div className="mc-shell">
      <Sidebar role={session.user.role} facilityType={(session.user as any).facilityType} />
      <main className="mc-main">
        {children}
      </main>
    </div>
  )
}
