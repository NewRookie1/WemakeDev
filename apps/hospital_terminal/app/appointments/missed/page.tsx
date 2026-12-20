"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Stat, Empty } from "@/components/common"
import { TableSkeleton } from "@/components/page-skeleton";
import { notifySuccess, confirmAction, promptValue } from "@/lib/alert"
import { CircleAlert, PartyPopper } from "lucide-react"

export default function MissedAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMissedAppointments()
  }, [])

  const fetchMissedAppointments = async () => {
    setLoading(true)
    const res = await fetch("/api/appointments?status=missed&limit=200")
    const data = await res.json()
    setAppointments(data.appointments || [])
    setLoading(false)
  }

  const handleReschedule = async (id: string) => {
    const newDate = await promptValue("New date? (YYYY-MM-DD)")
    if (!newDate) return
    const newTime = await promptValue("New time? (HH:MM)")
    if (!newTime) return
    await fetch(`/api/appointments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "rescheduled", dateTime: `${newDate}T${newTime}`, rescheduledFrom: new Date().toISOString() }),
    })
    await notifySuccess("Appointment rescheduled!")
    fetchMissedAppointments()
  }

  const handleCancel = async (apt: any) => {
    const ok = await confirmAction(`Cancel the visit for ${apt.patientName || "this patient"}?`, {
      confirmLabel: "Yes, cancel it",
      details: [
        { label: "Who", value: `${apt.patientName || "—"}${apt.patientPhone ? ` · ${apt.patientPhone}` : ""}` },
        { label: "With", value: apt.doctorName || "—" },
        { label: "Was on", value: new Date(apt.dateTime).toLocaleString() },
      ],
    })
    if (!ok) return
    await fetch(`/api/appointments/${apt._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    })
    fetchMissedAppointments()
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Missed Appointments"
        sub="Follow up with patients who didn't show up"
        actions={
          <Link href="/appointments" className="mc-btn mc-btn-outline">
            ← All Appointments
          </Link>
        }
      />

      <div className="mc-grid-auto">
        <Stat label="Total missed" value={appointments.length} color="#dc2626" icon={<CircleAlert size={24} aria-hidden="true" />} />
      </div>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Needs follow-up ({appointments.length})</h2>
        </div>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : appointments.length === 0 ? (
          <Empty text="No missed appointments!" hint="Everyone showed up. Nice work." icon={<PartyPopper size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Was scheduled</th>
                  <th>Missed at</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.patientName}</div>
                      <div className="mc-sub" style={{ fontSize: "0.85rem" }}>{apt.patientPhone}</div>
                    </td>
                    <td>{apt.doctorName}</td>
                    <td>{new Date(apt.dateTime).toLocaleString()}</td>
                    <td>{apt.missedAt ? new Date(apt.missedAt).toLocaleString() : "—"}</td>
                    <td>
                      <div className="mc-actions">
                        <button onClick={() => handleReschedule(apt._id)} className="mc-btn mc-btn-primary" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                          Reschedule
                        </button>
                        <button onClick={() => handleCancel(apt)} className="mc-btn mc-btn-red" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                          Cancel
                        </button>
                      </div>
                    </td>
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
