"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Stat, Empty } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { RefreshCw, CalendarDays, Microscope } from "lucide-react"

export default function LabHomePage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [autoAssign, setAutoAssign] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [apptRes, reportsRes, settingsRes] = await Promise.all([
      fetch("/api/appointments?limit=200"),
      fetch("/api/test-reports?limit=200"),
      fetch("/api/facility-settings"),
    ])
    const apptData = apptRes.ok ? await apptRes.json() : {}
    const reportsData = reportsRes.ok ? await reportsRes.json() : {}
    const settingsData = settingsRes.ok ? await settingsRes.json() : {}
    setAppointments(apptData.appointments || [])
    setReports(reportsData.testReports || [])
    setAutoAssign(settingsData?.setting?.autoAssignAppointments === true)
    setLoading(false)
  }

  const today = new Date().toDateString()
  const todays = appointments.filter((a: any) => new Date(a.dateTime).toDateString() === today)
  const pending = reports.filter((r: any) => r.status === "pending" || r.status === "in_progress")

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Lab Desk"
        sub="Sample collections, test queue and results — your facility only"
        actions={
          <button onClick={fetchData} className="mc-btn mc-btn-gray">
            <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
          </button>
        }
      />

      <div className="mc-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <Stat label="Today's visits" value={String(todays.length)} />
        <Stat label="Scheduled" value={String(appointments.filter((a: any) => a.status === "scheduled").length)} />
        <Stat label="Tests awaiting results" value={String(pending.length)} />
        <Stat label="Auto-assign" value={autoAssign ? "ON" : "OFF"} />
      </div>

      <div className="mc-actions">
        <Link href="/lab/appointments" className="mc-btn mc-btn-primary">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Appointments
        </Link>
        <Link href="/lab/scheduler" className="mc-btn mc-btn-outline">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Calendar
        </Link>
        <Link href="/lab/results" className="mc-btn mc-btn-green">
          <Microscope size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Results ({pending.length})
        </Link>
      </div>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Today&apos;s visits ({todays.length})</h2>
          <p>Manage them orderly from Appointments</p>
        </div>
        {todays.length === 0 ? (
          <Empty text="Nothing scheduled for today" icon={<CalendarDays size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Technician</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todays
                  .sort((a: any, b: any) => +new Date(a.dateTime) - +new Date(b.dateTime))
                  .map((apt: any) => (
                    <tr key={apt._id}>
                      <td>{new Date(apt.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                      <td style={{ fontWeight: 600 }}>{apt.patientName || apt.patientId?.name}</td>
                      <td>{apt.doctorName || "—"}</td>
                      <td style={{ textTransform: "capitalize" }}>{apt.status}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
