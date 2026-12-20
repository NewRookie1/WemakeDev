"use client"

import Link from "next/link"
import { AppIcon, isAppIcon } from "@/components/icon"
import { Rocket, LockKeyhole, LayoutDashboard } from "lucide-react"

const MODULES = [
  { href: "/dashboard", title: "Dashboard", desc: "Today at a glance", icon: "dashboard", color: "#2563eb" },
  { href: "/allocator", title: "Bed Allocator", desc: "Critical patients first", icon: "beds", color: "#16a34a" },
  { href: "/allocator/transfer", title: "Ward Transfer", desc: "Move patients", icon: "transfer", color: "#7c3aed" },
  { href: "/patients", title: "Patients", desc: "Records & queue", icon: "patients", color: "#db2777" },
  { href: "/appointments", title: "Appointments", desc: "Book & manage visits", icon: "appointments", color: "#d97706" },
  { href: "/appointments/scheduler", title: "Scheduler", desc: "Day & week calendar", icon: "scheduler", color: "#0891b2" },
  { href: "/appointments/missed", title: "Missed Visits", desc: "Follow up", icon: "missed", color: "#dc2626" },
  { href: "/doctor/workflow", title: "Doctor Workflow", desc: "One inbox for care", icon: "workflow", color: "#059669" },
  { href: "/doctor/cases", title: "Case Files", desc: "Diagnosis & notes", icon: "cases", color: "#4f46e5" },
  { href: "/doctor/prescriptions", title: "Prescriptions", desc: "Medicines & dosage", icon: "prescriptions", color: "#9333ea" },
  { href: "/doctor/test-reports", title: "Test Reports", desc: "Orders & results", icon: "tests", color: "#0d9488" },
  { href: "/shifts", title: "Shifts", desc: "Doctor roster", icon: "shifts", color: "#b45309" },
  { href: "/admin/users", title: "Staff Accounts", desc: "Users & roles", icon: "users", color: "#475569" },
  { href: "/admin/facilities", title: "Facilities", desc: "Buildings & MPINs", icon: "facilities", color: "#0369a1" },
  { href: "/notifications/patients", title: "Message Patients", desc: "Send alerts", icon: "message", color: "#0284c7" },
  { href: "/notifications", title: "Notifications", desc: "Your inbox", icon: "notification", color: "#65a30d" },
]

const ACCESS_ROWS: [string, string, string, string][] = [
  ["View patients", "✓", "✓", "✓"],
  ["Add / edit patients", "✓", "✓", "✓ (general info only)"],
  ["Book appointments", "✓", "✓", "✓"],
  ["Case files", "✓", "✓", "✗"],
  ["Prescriptions", "✓", "✓", "✗"],
  ["Test reports", "✓", "✓", "✗"],
  ["Staff & shifts", "✓", "✗", "✗"],
]

export default function HomePage() {
  return (
    <div className="mc-page mc-stack" style={{ paddingTop: 32, paddingBottom: 40 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 132, height: 132, borderRadius: "50%", overflow: "hidden", display: "inline-flex", margin: "0 auto" }}>
          <AppIcon name="workflow" size={104} tile={132} />
        </div>
        <h1 className="mc-title" style={{ fontSize: "2.25rem", color: "#1d4ed8", marginTop: 12 }}>
          <Rocket size={20} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 8 }} />Swasthara Hospital System
        </h1>
        <p className="mc-sub" style={{ fontSize: "1.1rem" }}>
          Beds, patients, visits and doctors — in priority order, with access for every role.
        </p>
        <div className="mc-actions" style={{ justifyContent: "center", marginTop: 16 }}>
          <Link href="/login" className="mc-btn mc-btn-primary">
            <LockKeyhole size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Log In
          </Link>
          <Link href="/dashboard" className="mc-btn mc-btn-outline">
            <LayoutDashboard size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Open Dashboard
          </Link>
        </div>
      </div>

      <div>
        <h2 style={{ margin: "0 0 14px", fontSize: "1.3rem" }}>What do you want to do?</h2>
        <div className="mc-grid-auto">
          {MODULES.map((m) => (
            <Link key={m.href} href={m.href} className="mc-card mc-card-pad mc-clickable" style={{ textDecoration: "none", borderTop: `5px solid ${m.color}` }}>
              {isAppIcon(m.icon) ? (
                <AppIcon name={m.icon} size={26} tile={52} />
              ) : (
                <div style={{ fontSize: "1.8rem" }}>{m.icon}</div>
              )}
              <div style={{ fontWeight: 800, color: "#0f172a", marginTop: 8 }}>{m.title}</div>
              <div className="mc-sub" style={{ fontSize: "0.88rem" }}>{m.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Who can do what</h2>
          <p>Three roles, three access levels</p>
        </div>
        <div className="mc-table-wrap">
          <table className="mc-table">
            <thead>
              <tr>
                <th>Task</th>
                <th style={{ textAlign: "center" }}>Admin</th>
                <th style={{ textAlign: "center" }}>Doctor</th>
                <th style={{ textAlign: "center" }}>Receptionist</th>
              </tr>
            </thead>
            <tbody>
              {ACCESS_ROWS.map(([task, a, d, r]) => (
                <tr key={task}>
                  <td style={{ fontWeight: 600 }}>{task}</td>
                  <td style={{ textAlign: "center" }}>{a}</td>
                  <td style={{ textAlign: "center" }}>{d}</td>
                  <td style={{ textAlign: "center" }}>{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mc-sub" style={{ textAlign: "center" }}>
        Priority levels: <strong>L1</strong> Critical → L2 High → L3 Medium → L4 Low · Always treat <strong>L1</strong> first.
      </p>
    </div>
  )
}
