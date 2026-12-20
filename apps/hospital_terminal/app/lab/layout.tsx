import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

// Private-lab section: lab technicians (and admins) only.
export default async function LabLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  if (session.user.role !== "lab_technician" && session.user.role !== "admin") {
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
