"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePoller } from "@/lib/use-poller"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { AppIcon, isAppIcon } from "@/components/icon"

const groups: { heading: string; items: { title: string; href: string; icon: string; roles: string[]; facilities?: string[] }[] }[] = [
  {
    heading: "Overview",
    items: [{ title: "Dashboard", href: "/dashboard", icon: "dashboard", roles: ["admin", "doctor", "lab_technician", "receptionist", "user", "patient"] }],
  },
  {
    heading: "Beds & Wards",
    items: [
      { title: "Allocator Home", href: "/allocator", icon: "allocatorHome", roles: ["admin", "doctor"], facilities: ["hospital"] },
      { title: "Patient Queue", href: "/allocator/queue", icon: "queue", roles: ["admin", "doctor"], facilities: ["hospital"] },
      { title: "Assign Bed", href: "/allocator/assign", icon: "assignBed", roles: ["admin", "doctor"], facilities: ["hospital"] },
      { title: "Ward Transfer", href: "/allocator/transfer", icon: "transfer", roles: ["admin", "doctor"], facilities: ["hospital"] },
    ],
  },
  {
    heading: "Lab",
    items: [
      { title: "Lab Desk", href: "/lab", icon: "tests", roles: ["admin", "lab_technician"] },
      { title: "Lab Appointments", href: "/lab/appointments", icon: "appointments", roles: ["admin", "lab_technician"] },
      { title: "Lab Scheduler", href: "/lab/scheduler", icon: "scheduler", roles: ["admin", "lab_technician"] },
      { title: "Lab Results", href: "/lab/results", icon: "tests", roles: ["admin", "lab_technician"] },
    ],
  },
  {
    heading: "Clinic",
    items: [
      { title: "Clinic Home", href: "/clinic", icon: "dashboard", roles: ["admin", "doctor"], facilities: ["clinic"] },
      { title: "OPD Appointments", href: "/clinic/appointments", icon: "appointments", roles: ["admin", "doctor"], facilities: ["clinic"] },
      { title: "OPD Scheduler", href: "/clinic/scheduler", icon: "scheduler", roles: ["admin", "doctor"], facilities: ["clinic"] },
    ],
  },
  {
    heading: "Care",
    items: [
      { title: "Patients", href: "/patients", icon: "patients", roles: ["admin", "doctor", "receptionist"] },
      { title: "Appointments", href: "/appointments", icon: "appointments", roles: ["admin", "doctor", "receptionist"] },
      { title: "Scheduler", href: "/appointments/scheduler", icon: "scheduler", roles: ["admin", "doctor", "receptionist"] },
      { title: "Missed", href: "/appointments/missed", icon: "missed", roles: ["admin", "doctor", "receptionist"] },
      { title: "Doctor Workflow", href: "/doctor/workflow", icon: "workflow", roles: ["admin", "doctor", "lab_technician"] },
      { title: "Case Files", href: "/doctor/cases", icon: "cases", roles: ["admin", "doctor", "lab_technician", "receptionist", "patient"] },
      { title: "Prescriptions", href: "/doctor/prescriptions", icon: "prescriptions", roles: ["admin", "doctor", "lab_technician", "patient"] },
      { title: "Test Reports", href: "/doctor/test-reports", icon: "tests", roles: ["admin", "doctor", "lab_technician", "patient"] },
    ],
  },
  {
    heading: "Super Admin",
    items: [
      { title: "Facilities Control", href: "/super-admin/facilities", icon: "facilities", roles: ["superadmin"] },
    ],
  },
  {
    heading: "Manage",
    items: [
      { title: "Shifts", href: "/shifts", icon: "shifts", roles: ["admin"] },
      { title: "Wards", href: "/admin/wards", icon: "wards", roles: ["admin"] },
      { title: "Users", href: "/admin/users", icon: "users", roles: ["admin"] },
      { title: "Facilities", href: "/admin/facilities", icon: "facilities", roles: ["admin"] },
      { title: "Patient Messages", href: "/notifications/patients", icon: "message", roles: ["admin", "receptionist"] },
      { title: "Notifications", href: "/notifications", icon: "notification", roles: ["admin", "doctor", "receptionist"] },
      { title: "Settings", href: "/settings", icon: "settings", roles: ["admin", "doctor", "receptionist"] },
    ],
  },
]

const ACCESS_LABEL: Record<string, { text: string; color: string }> = {
  superadmin: { text: "SUPER ADMIN", color: "#7c3aed" },
  admin: { text: "FULL ACCESS", color: "#22c55e" },
  doctor: { text: "FULL ACCESS", color: "#3b82f6" },
  lab_technician: { text: "CLINICAL", color: "#3b82f6" },
  receptionist: { text: "EDIT GENERAL", color: "#f97316" },
  patient: { text: "VIEW ONLY", color: "#6b7280" },
  user: { text: "VIEW ONLY", color: "#6b7280" },
}

export function Sidebar({ role, facilityType }: { role: string; facilityType?: string }) {
  const pathname = usePathname()
  const access = ACCESS_LABEL[role] ?? ACCESS_LABEL.user
  // Legacy users without a facilityType behave like hospital staff.
  const myFacility = facilityType || "hospital"

  // Big sections expand/collapse. A section starts open when the current
  // page is one of its tasks; clicking the heading toggles it.
  // The big-section link itself (first item, e.g. Allocator Home) shows all tasks.
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [unread, setUnread] = useState(0)

  // Live unread-notification count for the sidebar bell badge.
  // Phase C: 60s poll + hidden-pause + backoff via shared hook.
  const load = async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" })
      if (!res.ok) return undefined
      const data = await res.json()
      if (typeof data?.unreadCount === "number") {
        setUnread(data.unreadCount)
        return { unread: data.unreadCount }
      }
    } catch {
      /* offline / logged out — keep last count */
    }
    return undefined
  }
  // First tick runs on mount (immediate), so no separate initial fetch.
  usePoller(load, { intervalMs: 60000 })
  const isOpen = (heading: string, items: { href: string }[]) => {
    if (heading in open) return open[heading]
    return items.some((item) => pathname === item.href || pathname.startsWith(item.href + "/"))
  }
  const toggle = (heading: string, items: { href: string }[]) => {
    setOpen((prev) => ({ ...prev, [heading]: !isOpen(heading, items) }))
  }

  return (
    <div className="mc-sidebar">
      <div className="mc-sidebar-brand">
        <h2 style={{ display: "flex", alignItems: "center", gap: 10, margin: 0 }}>
          <Image className="swasthara-logo" src="/logo.png" alt="Swasthara logo" width={48} height={48} priority />
          <Image src="/logo_name.png" alt="Swasthara" width={156} height={36} style={{ display: "block", borderRadius: 6, objectFit: "contain" }} priority />
        </h2>
        <p className="mc-sidebar-role">{role} panel</p>
        <span className="mc-access" style={{ backgroundColor: access.color }}>
          {access.text}
        </span>
      </div>

      <nav className="mc-nav">
        {groups.map((g) => {
          const visible = g.items.filter(
            (item) =>
              item.roles.includes(role) &&
              (!item.facilities || role === "admin" || item.facilities.includes(myFacility))
          )
          if (visible.length === 0) return null
          const expanded = isOpen(g.heading, visible)
          return (
            <div key={g.heading}>
              <button onClick={() => toggle(g.heading, visible)} className="mc-nav-sec" aria-expanded={expanded} style={{ width: "100%", textAlign: "left", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {g.heading}
                <span>{expanded ? "▾" : "▸"}</span>
              </button>
              {expanded &&
                visible.map((item) => {
                  const iconEl = isAppIcon(item.icon) ? (
                    <AppIcon name={item.icon} size={18} tile={32} />
                  ) : (
                    <span>{item.icon}</span>
                  )
                  const showBadge = item.href === "/notifications" && unread > 0
                  const badgeLabel = unread > 9 ? "9+" : String(unread)
                  return (
                    <Link key={item.href} href={item.href} className={`mc-nav-link${pathname === item.href ? " on" : ""}`} aria-current={pathname === item.href ? "page" : undefined}>
                      {showBadge ? (
                        <span style={{ position: "relative", display: "inline-flex", flexShrink: 0 }}>
                          {iconEl}
                          <span
                            style={{
                              position: "absolute",
                              top: -6,
                              right: -8,
                              minWidth: 18,
                              height: 18,
                              padding: "0 4px",
                              borderRadius: 9999,
                              background: "#ef4444",
                              color: "#fff",
                              fontSize: 11,
                              fontWeight: 800,
                              lineHeight: "18px",
                              textAlign: "center",
                            }}
                          >
                            {badgeLabel}
                          </span>
                        </span>
                      ) : (
                        iconEl
                      )}{" "}
                      {item.title}
                    </Link>
                  )
                })}
            </div>
          )
        })}
      </nav>

      <div className="mc-sidebar-foot">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mc-btn mc-btn-cyan mc-btn-block"
        >
          Logout
        </button>
      </div>
    </div>
  )
}
