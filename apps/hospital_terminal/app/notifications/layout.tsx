import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Sidebar } from "@/components/sidebar"

export default async function NotificationsLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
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
