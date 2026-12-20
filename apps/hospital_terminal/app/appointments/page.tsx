"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { PageHead, Card, Empty, PriorityBadge, Field, Btn } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError, confirmAction, promptValue } from "@/lib/alert"
import { Search, RefreshCw, Plus, CalendarDays, Hourglass } from "lucide-react"

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
]

const STATUS_BADGE: Record<string, string> = {
  scheduled: "mc-badge mc-badge-blue",
  completed: "mc-badge mc-badge-green",
  missed: "mc-badge mc-badge-red",
  cancelled: "mc-badge mc-badge-gray",
  rescheduled: "mc-badge mc-badge-amber",
}

interface Patient {
  _id: string
  name: string
  patientId: string
}

const EMPTY_FORM = {
  doctorId: "",
  doctorName: "",
  date: new Date().toISOString().split("T")[0],
  time: "09:00",
  type: "consultation",
  reason: "",
  priority: 4,
  feeRupees: "",
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [shifts, setShifts] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "scheduled" | "rescheduled" | "completed" | "missed" | "cancelled">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [booking, setBooking] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length > 0) {
      const filtered = patients.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.patientId.toLowerCase().includes(query.toLowerCase())
      )
      setSearchResults(filtered.slice(0, 10))
      setShowDropdown(true)
    } else {
      setSearchResults([])
      setShowDropdown(false)
    }
  }

  const selectPatient = (patient: Patient) => {
    setSelectedPatient(patient)
    setSearchQuery(`${patient.name} (${patient.patientId})`)
    setShowDropdown(false)
  }

  const fetchData = async () => {
    setLoading(true)
    const [apptRes, patientsRes, doctorsRes, shiftsRes] = await Promise.all([
      fetch("/api/appointments?limit=200"),
      fetch("/api/patients?limit=200"),
      fetch("/api/users?limit=200"),
      fetch("/api/shifts?limit=200"),
    ])
    const apptData = await apptRes.json()
    const patientsData = await patientsRes.json()
    const doctorsData = await doctorsRes.json()
    const shiftsData = await shiftsRes.json()

    setAppointments(apptData.appointments || [])
    setPatients(patientsData.patients || [])
    setDoctors(doctorsData.users?.filter((u: any) => u.role === "doctor") || [])
    setShifts(shiftsData.shifts || [])
    setLoading(false)
  }

  const getAvailableTimeSlots = (doctorId: string, date: string) => {
    const doctorShifts = shifts.filter((s: any) => s.doctorId === doctorId && s.date === date)
    const slotsToUse = doctorShifts.length === 0 ? [{ startTime: "09:00", endTime: "17:00" }] : doctorShifts
    const bookedTimes = appointments
      .filter((a: any) => a.doctorId === doctorId && a.dateTime?.includes(date) && a.status === "scheduled")
      .map((a: any) => new Date(a.dateTime).toTimeString().slice(0, 5))
    const availableSlots: string[] = []
    slotsToUse.forEach((shift: any) => {
      TIME_SLOTS.forEach((slot) => {
        if (slot >= shift.startTime && slot < shift.endTime && !bookedTimes.includes(slot)) {
          availableSlots.push(slot)
        }
      })
    })
    return availableSlots.sort()
  }

  const handleSubmit = async () => {
    if (!selectedPatient || !form.doctorId || !form.date || !form.time) {
      await notify("Please pick a patient, doctor, date and time.")
      return
    }
    setBooking(true)
    try {
      const dateTime = `${form.date}T${form.time}:00`
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        doctorId: form.doctorId,
        dateTime,
        type: form.type,
        reason: form.reason,
        priority: form.priority,
        // Booking fee in paise (₹500 → 50000). Empty/0 = free visit.
        feeAmountPaise: Math.round((parseFloat(form.feeRupees) || 0) * 100),
      }),
    })
    const data = await res.json()
    if (data.success) {
      await notifySuccess(data.paymentRequired ? `Visit booked for ${selectedPatient.name} — collect payment from Token Queue (payment pending).` : `Visit booked for ${selectedPatient.name}!`)
      setShowForm(false)
      setForm({ ...EMPTY_FORM, date: new Date().toISOString().split("T")[0] })
      setSelectedPatient(null)
      setSearchQuery("")
      fetchData()
    } else {
      await notifyError(data.message || "Could not book. Try again.")
    }
    } catch {
      await notifyError("Could not reach the server.")
    } finally {
      setBooking(false)
    }
  }

  const handleCancel = async (apt: any) => {
    const who = apt.patientName || apt.patientId?.name || "this patient"
    const ok = await confirmAction(`Cancel ${who}'s visit? The slot becomes free for someone else.`, {
      confirmLabel: "Yes, cancel it",
      details: [
        { label: "Who", value: `${who}${apt.patientPhone || apt.patientId?.phone ? ` · ${apt.patientPhone || apt.patientId?.phone}` : ""}` },
        { label: "With", value: apt.doctorName || apt.doctorId?.name || "—" },
        { label: "When", value: new Date(apt.dateTime).toLocaleString() },
      ],
    })
    if (!ok) return
    await fetch(`/api/appointments/${apt._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    })
    fetchData()
  }

  const handleReschedule = async (appointment: any) => {
    const newDate = await promptValue("New date? (YYYY-MM-DD)", appointment.dateTime?.split("T")[0] ?? "")
    if (!newDate) return
    const newTime = await promptValue("New time? (HH:MM)", appointment.dateTime?.split("T")[1]?.slice(0, 5) ?? "")
    if (!newTime) return
    await fetch(`/api/appointments/${appointment._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "rescheduled", dateTime: `${newDate}T${newTime}`, rescheduledFrom: new Date().toISOString() }),
    })
    await notifySuccess("Appointment rescheduled!")
    fetchData()
  }

  const filteredAppointments = appointments.filter((a: any) => filter === "all" || a.status === filter)
  const availableSlots = form.doctorId && form.date ? getAvailableTimeSlots(form.doctorId, form.date) : []
  const countFor = (s: string) => appointments.filter((a: any) => s === "all" || a.status === s).length

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Appointments"
        sub={`${appointments.length} total · routine and follow-up visits`}
        actions={
          <>
            <button onClick={fetchData} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
            <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
              {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />New Appointment</span>}
            </button>
          </>
        }
      />

      <div className="mc-actions" role="tablist" aria-label="Filter by status">
        {(["all", "scheduled", "rescheduled", "completed", "missed", "cancelled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`mc-btn ${filter === s ? "mc-btn-primary" : "mc-btn-outline"}`}
            style={{ textTransform: "capitalize" }}
          >
            {s} ({countFor(s)})
          </button>
        ))}
      </div>

      {showForm && (
        <Card title="Book new appointment" sub="Pick a patient, doctor, and a free time slot.">
          <div className="mc-form-grid-2" style={{ marginBottom: 16 }}>
            <div style={{ position: "relative" }} ref={searchRef}>
              <Field label="Patient *">
                <span style={{ position: "relative", display: "block" }}>
                  <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: .55 }} />
                  <input
                    className="mc-input"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => searchQuery && setShowDropdown(true)}
                    placeholder="Search patient by name or ID…"
                    style={{ paddingLeft: 34 }}
                  />
                </span>
              </Field>
              {showDropdown && searchResults.length > 0 && (
                <div className="mc-card" style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100, marginTop: 6, maxHeight: 280, overflowY: "auto" }}>
                  {searchResults.map((patient) => (
                    <div key={patient._id} onClick={() => selectPatient(patient)} className="mc-clickable" style={{ padding: "12px 16px", borderBottom: "1px solid #eef2f7" }}>
                      <div style={{ fontWeight: 600 }}>{patient.name}</div>
                      <span className="mc-code">{patient.patientId}</span>
                    </div>
                  ))}
                </div>
              )}
              {showDropdown && searchQuery && searchResults.length === 0 && (
                <div className="mc-card mc-card-pad" style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100, marginTop: 6 }}>
                  <span className="mc-sub">No patients found</span>
                </div>
              )}
            </div>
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
                  <option key={d._id} value={d._id}>
                    {d.name} {d.specialization ? `(${d.specialization})` : ""}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mc-form-grid" style={{ marginBottom: 16 }}>
            <Field label="Date *">
              <input className="mc-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Time * (only free slots shown)">
              <select
                className="mc-select"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                disabled={!form.doctorId || !form.date}
              >
                {availableSlots.length === 0 ? (
                  <option value="">Select doctor & date first</option>
                ) : (
                  availableSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))
                )}
              </select>
            </Field>
            <Field label="Priority">
              <select className="mc-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) })}>
                <option value={1}>L1 · Critical</option>
                <option value={2}>L2 · High</option>
                <option value={3}>L3 · Medium</option>
                <option value={4}>L4 · Low</option>
              </select>
            </Field>
          </div>

          <div className="mc-form-grid-2" style={{ marginBottom: 20 }}>
            <Field label="Visit type">
              <select className="mc-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="consultation">Consultation</option>
                <option value="followup">Follow-up</option>
                <option value="emergency">Emergency</option>
                <option value="checkup">Routine Checkup</option>
              </select>
            </Field>
            <Field label="Reason for visit">
              <input className="mc-input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. Fever follow-up" />
            </Field>
            <Field label="Fee ₹ (0 = free visit)">
              <input className="mc-input" type="number" min="0" step="1" value={form.feeRupees} onChange={(e) => setForm({ ...form, feeRupees: e.target.value })} placeholder="e.g. 500" />
            </Field>
          </div>

          <Btn color="green" onClick={handleSubmit} disabled={booking}><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{booking ? <><Hourglass size={18} aria-hidden="true" />Booking…</> : <><CalendarDays size={18} aria-hidden="true" />Book Appointment</>}</span></Btn>
        </Card>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>
            {filter === "all" ? "All appointments" : `${filter} appointments`} ({filteredAppointments.length})
          </h2>
        </div>
        {filteredAppointments.length === 0 ? (
          <Empty text={filter === "all" ? "No appointments found" : `No ${filter} appointments — no results for this filter`} hint={filter === "all" ? undefined : "Try another status filter."} icon={<CalendarDays size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((apt: any) => (
                  <tr key={apt._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.patientName || apt.patientId?.name || "N/A"}</div>
                      <div className="mc-sub" style={{ fontSize: "0.85rem" }}>{apt.patientPhone || apt.patientId?.phone || ""}</div>
                    </td>
                    <td>{apt.doctorName || apt.doctorId?.name || "N/A"}</td>
                    <td>
                      <div>{new Date(apt.dateTime).toLocaleDateString()}</div>
                      <div className="mc-sub" style={{ fontSize: "0.85rem" }}>{new Date(apt.dateTime).toLocaleTimeString()}</div>
                    </td>
                    <td style={{ textTransform: "capitalize" }}>{apt.type}</td>
                    <td>
                      <PriorityBadge level={apt.priority} />
                    </td>
                    <td>
                      <span className={STATUS_BADGE[apt.status] ?? "mc-badge mc-badge-gray"} style={{ textTransform: "capitalize" }}>
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      <div className="mc-actions">
                        {(apt.status === "scheduled" || apt.status === "rescheduled") && (
                          <>
                            <button onClick={() => handleReschedule(apt)} className="mc-btn mc-btn-amber" style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.85rem" }}>
                              Reschedule
                            </button>
                            <button onClick={() => handleCancel(apt)} className="mc-btn mc-btn-red" style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.85rem" }}>
                              Cancel
                            </button>
                          </>
                        )}
                        {apt.status === "missed" && (
                          <button onClick={() => handleReschedule(apt)} className="mc-btn mc-btn-primary" style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.85rem" }}>
                            Re-book
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mc-actions">
        <Link href="/appointments/scheduler" className="mc-btn mc-btn-primary">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Calendar Scheduler
        </Link>
        <Link href="/appointments/missed" className="mc-btn mc-btn-red">
          Missed Appointments
        </Link>
      </div>
    </div>
  )
}
