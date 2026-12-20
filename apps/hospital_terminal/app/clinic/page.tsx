"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Stat, Empty } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { RefreshCw, CalendarDays } from "lucide-react"

export default function ClinicHomePage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [autoAssign, setAutoAssign] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [apptRes, settingsRes] = await Promise.all([
      fetch("/api/appointments?limit=200"),
      fetch("/api/facility-settings"),
    ])
    const apptData = apptRes.ok ? await apptRes.json() : {}
    const settingsData = settingsRes.ok ? await settingsRes.json() : {}
    setAppointments(apptData.appointments || [])
    setAutoAssign(settingsData?.setting?.autoAssignAppointments === true)
    setLoading(false)
  }

  const today = new Date().toDateString()
  const todays = appointments.filter((a: any) => new Date(a.dateTime).toDateString() === today)

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Clinic Desk"
        sub="OPD visits for your clinic — appointments, calendar and case files, without bed management"
        actions={
          <button onClick={fetchData} className="mc-btn mc-btn-gray">
            <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
          </button>
        }
      />

      <div className="mc-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <Stat label="Today's OPD visits" value={String(todays.length)} />
        <Stat label="Scheduled" value={String(appointments.filter((a: any) => a.status === "scheduled").length)} />
        <Stat label="Follow-ups due" value={String(appointments.filter((a: any) => a.type === "followup" && (a.status === "scheduled" || a.status === "rescheduled")).length)} />
        <Stat label="Auto-assign" value={autoAssign ? "ON" : "OFF"} />
      </div>

      <div className="mc-actions">
        <Link href="/clinic/appointments" className="mc-btn mc-btn-primary">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />OPD Appointments
        </Link>
        <Link href="/clinic/scheduler" className="mc-btn mc-btn-outline">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Calendar
        </Link>
        <Link href="/doctor/cases" className="mc-btn mc-btn-green">
          Case Files
        </Link>
        <Link href="/doctor/prescriptions" className="mc-btn mc-btn-amber">
          Prescriptions
        </Link>
      </div>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Today&apos;s OPD ({todays.length})</h2>
          <p>Manage them orderly from OPD Appointments</p>
        </div>
        {todays.length === 0 ? (
          <Empty text="No OPD visits scheduled for today" icon={<CalendarDays size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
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
