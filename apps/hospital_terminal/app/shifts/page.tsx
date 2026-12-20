"use client"

import { useState, useEffect } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { notify, confirmAction } from "@/lib/alert"
import { Plus, Save, UserRoundCog } from "lucide-react"

const EMPTY_FORM = { doctorId: "", doctorName: "", ward: "", date: "", startTime: "09:00", endTime: "17:00" }

export default function ShiftsPage() {
  const [shifts, setShifts] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })

  const fetchData = async () => {
    const [shiftsRes, doctorsRes, wardsRes] = await Promise.all([
      fetch("/api/shifts?limit=200"),
      fetch("/api/users?limit=200"),
      fetch("/api/wards?limit=200"),
    ])
    setShifts((await shiftsRes.json()).shifts || [])
    setDoctors(((await doctorsRes.json()).users || []).filter((u: any) => u.role === "doctor"))
    setWards((await wardsRes.json()).wards || [])
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only fetch
  }, [])

  const handleSubmit = async () => {
    if (!form.doctorId || !form.date || !form.ward) {
      await notify("Please pick a doctor, a ward, and a date first.")
      return
    }
    await fetch("/api/shifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setShowForm(false)
    setForm({ ...EMPTY_FORM })
    fetchData()
  }

  const deleteShift = async (shift: any) => {
    const ok = await confirmAction(`Delete ${shift.doctorName || "this doctor"}'s shift?`, {
      confirmLabel: "Yes, delete",
      details: [
        { label: "Who", value: shift.doctorName || "—" },
        { label: "Where", value: shift.ward || "—" },
        { label: "When", value: `${shift.date ? new Date(shift.date).toLocaleDateString() : "—"} · ${shift.startTime || ""}–${shift.endTime || ""}` },
      ],
    })
    if (!ok) return
    await fetch(`/api/shifts/${shift._id}`, { method: "DELETE" })
    fetchData()
  }

  const getWeekDays = () => {
    const days = []
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      days.push(day)
    }
    return days
  }

  const getShiftsForDay = (date: Date) => {
    return shifts.filter((shift) => new Date(shift.date).toDateString() === date.toDateString())
  }

  const weekDays = getWeekDays()
  const todayStr = new Date().toDateString()

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Shift Roster"
        sub={`${shifts.length} shift(s) · who works where, this week`}
        actions={
          <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Shift</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 16px" }}>New shift</h2>
          <div className="mc-form-grid" style={{ marginBottom: 16 }}>
            <Field label="Doctor *">
              <select
                className="mc-select"
                value={form.doctorId}
                onChange={(e) => {
                  const doctor = doctors.find((d) => d._id === e.target.value)
                  setForm({ ...form, doctorId: e.target.value, doctorName: doctor?.name || "" })
                }}
              >
                <option value="">— Select doctor —</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Ward *">
              <select className="mc-select" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}>
                <option value="">— Select ward —</option>
                {wards.map((w) => (
                  <option key={w._id} value={w.name}>{w.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Date *">
              <input className="mc-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
          </div>
          <div className="mc-form-grid-2" style={{ marginBottom: 20 }}>
            <Field label="Starts at">
              <input className="mc-input" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </Field>
            <Field label="Ends at">
              <input className="mc-input" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </Field>
          </div>
          <button onClick={handleSubmit} className="mc-btn mc-btn-green">
            <Save size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save Shift
          </button>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>This week</h2>
          <p>Tap a green shift to delete it</p>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "140px repeat(7, 1fr)", minWidth: 860, background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
            <div />
            {weekDays.map((day) => {
              const isToday = day.toDateString() === todayStr
              return (
                <div key={day.toISOString()} style={{ padding: "10px 4px", textAlign: "center", borderLeft: "1px solid #e2e8f0", background: isToday ? "#eff6ff" : undefined }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: isToday ? "#2563eb" : "#64748b", textTransform: "uppercase" }}>
                    {day.toLocaleDateString("en-US", { weekday: "short" })}
                  </div>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: isToday ? "#2563eb" : "#0f172a" }}>{day.getDate()}</div>
                </div>
              )
            })}
          </div>
          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {doctors.slice(0, 5).map((doctor) => (
              <div key={doctor._id} style={{ display: "grid", gridTemplateColumns: "140px repeat(7, 1fr)", borderBottom: "1px solid #eef2f7", minWidth: 860 }}>
                <div style={{ padding: 12, borderRight: "1px solid #e2e8f0", fontWeight: 700 }}>{doctor.name}</div>
                {weekDays.map((day) => {
                  const dayShifts = getShiftsForDay(day).filter((s) => s.doctorId === doctor._id)
                  return (
                    <div key={day.toISOString()} style={{ padding: 5, borderRight: "1px solid #eef2f7", minHeight: 62, background: dayShifts.length > 0 ? "#f0fdf4" : "#EBEAF1" }}>
                      {dayShifts.map((shift) => (
                        <button
                          key={shift._id}
                          onClick={() => deleteShift(shift)}
                          title="Tap to delete this shift"
                          className="mc-btn mc-btn-green"
                          style={{ minHeight: 0, padding: "5px 8px", fontSize: "0.8rem", display: "block", width: "100%", marginBottom: 4 }}
                        >
                          {shift.startTime}–{shift.endTime}
                          <br />
                          {shift.ward}
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Upcoming shifts (next 10)</h2>
        </div>
        {shifts.length === 0 ? (
          <Empty text="No shifts scheduled" icon={<UserRoundCog size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Ward</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shifts.slice(0, 10).map((shift) => (
                  <tr key={shift._id}>
                    <td style={{ fontWeight: 600 }}>{shift.doctorName}</td>
                    <td>{shift.ward}</td>
                    <td>{new Date(shift.date).toLocaleDateString()}</td>
                    <td>
                      {shift.startTime} – {shift.endTime}
                    </td>
                    <td>
                      <button onClick={() => deleteShift(shift)} className="mc-btn mc-btn-red" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                        Delete
                      </button>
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
