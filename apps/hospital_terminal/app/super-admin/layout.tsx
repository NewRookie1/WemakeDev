import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  if (session.user.role !== "superadmin") {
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
