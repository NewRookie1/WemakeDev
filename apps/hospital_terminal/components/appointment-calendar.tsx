"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead } from "@/components/common"
import { TableSkeleton } from "@/components/page-skeleton";

// Shared day/week appointment calendar. Used by the hospital scheduler and
// copied for the lab + clinic schedulers — same behaviour everywhere:
// `fetchUrl` scopes which appointments load, `backHref` points back to the
// matching appointment list.
const STATUS_COLORS: Record<string, string> = {
  scheduled: "#2563eb",
  rescheduled: "#d97706",
  completed: "#16a34a",
  missed: "#dc2626",
  cancelled: "#64748b",
}

export default function AppointmentCalendar({
  title = "Scheduler",
  fetchUrl = "/api/appointments?limit=200",
  backHref = "/appointments",
  backLabel = "← All Appointments",
}: {
  title?: string
  fetchUrl?: string
  backHref?: string
  backLabel?: string
}) {
  const [appointments, setAppointments] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [view, setView] = useState<"day" | "week">("week")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchUrl])

  const fetchAppointments = async () => {
    setLoading(true)
    const res = await fetch(fetchUrl)
    const data = await res.json()
    setAppointments(data.appointments || [])
    setLoading(false)
  }

  const getDaysInWeek = () => {
    const days = []
    const start = new Date(selectedDate)
    start.setDate(start.getDate() - start.getDay())
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      days.push(day)
    }
    return days
  }

  const hours = Array.from({ length: 12 }, (_, i) => i + 8)

  const navigateWeek = (direction: number) => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + direction * 7)
    setSelectedDate(d)
  }

  const navigateDay = (direction: number) => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + direction)
    setSelectedDate(d)
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title={title}
        sub={`${view === "week" ? "Weekly overview" : "Daily view"} · ${appointments.length} appointment(s)`}
        actions={
          <Link href={backHref} className="mc-btn mc-btn-outline">
            {backLabel}
          </Link>
        }
      />

      <section className="mc-card mc-card-pad">
        <div className="mc-actions" style={{ justifyContent: "space-between" }}>
          <div className="mc-actions">
            <button onClick={() => (view === "week" ? navigateWeek(-1) : navigateDay(-1))} className="mc-btn mc-btn-outline">
              ← Prev
            </button>
            <button onClick={() => setSelectedDate(new Date())} className="mc-btn mc-btn-outline">
              Today
            </button>
            <button onClick={() => (view === "week" ? navigateWeek(1) : navigateDay(1))} className="mc-btn mc-btn-outline">
              Next →
            </button>
          </div>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
            {selectedDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h2>
          <div className="mc-actions">
            <button onClick={() => setView("day")} className={`mc-btn ${view === "day" ? "mc-btn-primary" : "mc-btn-outline"}`}>
              Day
            </button>
            <button onClick={() => setView("week")} className={`mc-btn ${view === "week" ? "mc-btn-primary" : "mc-btn-outline"}`}>
              Week
            </button>
          </div>
        </div>
      </section>

      <div className="mc-actions" aria-label="Status legend">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <span key={status} className="mc-sub" style={{ display: "flex", alignItems: "center", gap: 6, textTransform: "capitalize" }}>
            <span style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: color }} />
            {status}
          </span>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : view === "day" ? (
        <DayView date={selectedDate} appointments={appointments} hours={hours} onRefresh={fetchAppointments} />
      ) : (
        <WeekView days={getDaysInWeek()} appointments={appointments} hours={hours} onRefresh={fetchAppointments} selectedDate={selectedDate} />
      )}
    </div>
  )
}

function DayView({ date, appointments, hours, onRefresh }: { date: Date; appointments: any[]; hours: number[]; onRefresh: () => void }) {
  const dayAppts = appointments.filter((apt: any) => new Date(apt.dateTime).toDateString() === date.toDateString())

  return (
    <section className="mc-card">
      <div className="mc-card-head">
        <h2>
          {date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {dayAppts.length} visit(s)
        </h2>
      </div>
      <div style={{ maxHeight: 540, overflowY: "auto" }}>
        {hours.map((hour: number) => (
          <div key={hour} style={{ display: "flex", borderBottom: "1px solid #eef2f7", minHeight: 64 }}>
            <div style={{ width: 84, padding: "10px 12px", borderRight: "1px solid #e2e8f0", color: "#64748b", fontSize: "0.9rem", fontWeight: 600, flexShrink: 0 }}>
              {String(hour).padStart(2, "0")}:00
            </div>
            <div style={{ flex: 1, padding: 6, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "start" }}>
              {dayAppts
                .filter((apt: any) => new Date(apt.dateTime).getHours() === hour)
                .map((apt: any) => (
                  <AppointmentCard key={apt._id} appointment={apt} onRefresh={onRefresh} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function WeekView({ days, appointments, hours, onRefresh, selectedDate }: { days: Date[]; appointments: any[]; hours: number[]; onRefresh: () => void; selectedDate: Date }) {
  const today = new Date()
  void onRefresh
  void selectedDate

  return (
    <section className="mc-card" style={{ overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "84px repeat(7, 1fr)", borderBottom: "2px solid #e2e8f0", minWidth: 760 }}>
        <div />
        {days.map((day: Date) => {
          const isToday = day.toDateString() === today.toDateString()
          return (
            <div key={day.toISOString()} style={{ padding: "10px 4px", textAlign: "center", borderLeft: "1px solid #e2e8f0", background: isToday ? "#eff6ff" : "#f8fafc" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: isToday ? "#2563eb" : "#64748b", textTransform: "uppercase" }}>
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </div>
              <div
                style={{
                  fontSize: "1.25rem", fontWeight: 800, color: isToday ? "#2563eb" : "#0f172a",
                  width: 36, height: 36, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center",
                  background: isToday ? "#dbeafe" : "transparent", marginTop: 2,
                }}
              >
                {day.getDate()}
              </div>
            </div>
          )
        })}
      </div>
      <div style={{ maxHeight: 540, overflowY: "auto" }}>
        {hours.map((hour: number) => (
          <div key={hour} style={{ display: "grid", gridTemplateColumns: "84px repeat(7, 1fr)", borderBottom: "1px solid #eef2f7", minHeight: 52, minWidth: 760 }}>
            <div style={{ padding: "8px 10px", borderRight: "1px solid #e2e8f0", color: "#64748b", fontSize: "0.85rem", fontWeight: 600 }}>
              {String(hour).padStart(2, "0")}:00
            </div>
            {days.map((day: Date) => {
              const cellAppts = appointments.filter((apt: any) => {
                const d = new Date(apt.dateTime)
                return d.toDateString() === day.toDateString() && d.getHours() === hour
              })
              return (
                <div key={day.toISOString()} style={{ borderLeft: "1px solid #eef2f7", padding: 3, display: "flex", flexDirection: "column", gap: 3 }}>
                  {cellAppts.map((apt: any) => (
                    <div
                      key={apt._id}
                      title={`${apt.patientName} — ${apt.doctorName}`}
                      style={{
                        backgroundColor: STATUS_COLORS[apt.status] || "#2563eb", color: "#fff", padding: "4px 7px",
                        borderRadius: 5, fontSize: "0.8rem", lineHeight: 1.35, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}
                    >
                      {new Date(apt.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {apt.patientName}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}

function AppointmentCard({ appointment, onRefresh }: { appointment: any; onRefresh: () => void }) {
  const color = STATUS_COLORS[appointment.status] || "#2563eb"

  const handleStatus = async (status: string) => {
    await fetch(`/api/appointments/${appointment._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(status === "missed" ? { status, missedAt: new Date().toISOString() } : { status }),
    })
    onRefresh()
  }

  return (
    <div style={{ backgroundColor: color, color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: "0.9rem", minWidth: 200 }}>
      <div style={{ fontWeight: 700 }}>
        {new Date(appointment.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {appointment.patientName}
      </div>
      <div style={{ fontSize: "0.82rem", opacity: 0.9 }}>Dr. {appointment.doctorName}</div>
      {(appointment.status === "scheduled" || appointment.status === "rescheduled") && (
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <button onClick={() => handleStatus("completed")} className="mc-btn" style={{ minHeight: 32, padding: "4px 12px", fontSize: "0.8rem", background: "#EBEAF1", color: "#16a34a" }}>
            ✓ Done
          </button>
          <button onClick={() => handleStatus("missed")} className="mc-btn" style={{ minHeight: 32, padding: "4px 12px", fontSize: "0.8rem", background: "#EBEAF1", color: "#dc2626" }}>
            Missed
          </button>
        </div>
      )}
    </div>
  )
}
