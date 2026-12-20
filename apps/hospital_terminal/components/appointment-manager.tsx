"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { PageHead, Card, Empty, PriorityBadge, Field, Btn } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError, confirmAction, promptValue } from "@/lib/alert"
import { Search, RefreshCw, Plus, CalendarDays } from "lucide-react"

// Shared appointment manager for the lab + clinic sections: orderly list
// with status filters, booking form (patient search + free-slot picker),
// the facility auto-assign ON/OFF toggle, and a calendar link.
// The hospital /appointments page keeps its own copy; this one is scoped
// to the caller's facility by the API and the staff picker.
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

export default function AppointmentManager({
  title,
  assigneeRoles,
  assigneeLabel,
  typeOptions,
  defaultType,
  schedulerHref,
  scopeNote,
}: {
  title: string
  subtitle: string
  assigneeRoles: ("doctor" | "lab_technician")[]
  assigneeLabel: string
  typeOptions: { value: string; label: string }[]
  defaultType: string
  schedulerHref: string
  scopeNote?: string
}) {
  const [appointments, setAppointments] = useState<any[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [staff, setStaff] = useState<any[]>([])
  const [facilityId, setFacilityId] = useState<string>("")
  const [autoAssign, setAutoAssign] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "scheduled" | "rescheduled" | "completed" | "missed" | "cancelled">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const [form, setForm] = useState({
    assigneeId: "",
    date: new Date().toISOString().split("T")[0],
    time: "09:00",
    type: defaultType,
    reason: "",
    priority: 4,
  })

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const fetchData = async () => {
    setLoading(true)
    const [apptRes, patientsRes, usersRes, sessionRes, settingsRes] = await Promise.all([
      fetch("/api/appointments?limit=200"),
      fetch("/api/patients?limit=200"),
      fetch("/api/users?limit=200"),
      fetch("/api/auth/session"),
      fetch("/api/facility-settings"),
    ])
    const apptData = apptRes.ok ? await apptRes.json() : {}
    const patientsData = patientsRes.ok ? await patientsRes.json() : {}
    const usersData = usersRes.ok ? await usersRes.json() : {}
    const sessionData = sessionRes.ok ? await sessionRes.json() : {}
    const settingsData = settingsRes.ok ? await settingsRes.json() : {}
    const fid = sessionData?.user?.facilityId || ""
    setFacilityId(fid)
    setAppointments(apptData.appointments || [])
    setPatients(patientsData.patients || [])
    const allStaff = usersData.users || []
    setStaff(allStaff.filter((u: any) => assigneeRoles.includes(u.role) && (!fid || !u.facilityId || u.facilityId === fid)))
    setAutoAssign(settingsData?.setting?.autoAssignAppointments === true)
    setLoading(false)
  }

  const handleToggle = async () => {
    setToggling(true)
    const res = await fetch("/api/facility-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ autoAssignAppointments: !autoAssign }),
    })
    const data = await res.json()
    if (data.success) {
      setAutoAssign(data.setting.autoAssignAppointments)
      await notifySuccess(`Auto-assign ${data.setting.autoAssignAppointments ? "ON — new bookings pick the least-loaded staff" : "OFF — every booking needs an assignee"}`)
    } else {
      await notifyError(data.message || "Could not save the toggle.")
    }
    setToggling(false)
  }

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

  const getAvailableTimeSlots = (assigneeId: string, date: string) => {
    const bookedTimes = appointments
      .filter((a: any) => String(a.doctorId?._id || a.doctorId) === assigneeId && a.dateTime?.includes(date) && (a.status === "scheduled" || a.status === "rescheduled"))
      .map((a: any) => new Date(a.dateTime).toTimeString().slice(0, 5))
    return TIME_SLOTS.filter((slot) => !bookedTimes.includes(slot))
  }

  const handleSubmit = async () => {
    if (!selectedPatient) {
      await notify("Please pick a patient first.")
      return
    }
    if (!form.assigneeId && !autoAssign) {
      await notify(`Please pick a ${assigneeLabel.toLowerCase()} — or turn auto-assign ON.`)
      return
    }
    if (!form.date) {
      await notify("Please pick a date (or clear it with auto-assign ON for the next free slot).")
      return
    }
    const payload: any = {
      patientId: selectedPatient._id,
      type: form.type,
      reason: form.reason,
      priority: form.priority,
      facilityId: facilityId || undefined,
    }
    if (form.assigneeId) payload.doctorId = form.assigneeId
    if (form.time) payload.dateTime = `${form.date}T${form.time}:00`
    else if (form.date) payload.dateTime = `${form.date}T09:00:00`
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    if (data.success) {
      await notifySuccess(
        data.autoAssigned
          ? `Booked for ${selectedPatient.name} — auto-assigned to ${data.appointment.doctorName}!`
          : `Booked for ${selectedPatient.name}!`
      )
      setShowForm(false)
      setForm({ assigneeId: "", date: new Date().toISOString().split("T")[0], time: "09:00", type: defaultType, reason: "", priority: 4 })
      setSelectedPatient(null)
      setSearchQuery("")
      fetchData()
    } else {
      await notifyError(data.message || "Could not book. Try again.")
    }
  }

  const handleCancel = async (apt: any) => {
    const who = apt.patientName || apt.patientId?.name || "this patient"
    const ok = await confirmAction(`Cancel ${who}'s visit? The slot becomes free for someone else.`, {
      confirmLabel: "Yes, cancel it",
      details: [
        { label: "Who", value: `${who}` },
        { label: "With", value: apt.doctorName || "—" },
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
  const availableSlots = form.assigneeId && form.date ? getAvailableTimeSlots(form.assigneeId, form.date) : []
  const countFor = (s: string) => appointments.filter((a: any) => s === "all" || a.status === s).length

  if (loading) {
    return <PageSkeleton stats={false} rows={4} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title={title}
        sub={`${appointments.length} total${scopeNote ? ` · ${scopeNote}` : ""}`}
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

      <section className="mc-card mc-card-pad">
        <div className="mc-actions" style={{ justifyContent: "space-between" }}>
          <div>
            <strong>⚙️ Auto-assign appointments: {autoAssign ? "ON" : "OFF"}</strong>
            <p className="mc-sub" style={{ margin: "4px 0 0" }}>
              {autoAssign
                ? "Bookings without an assignee go to the least-loaded staff member automatically."
                : "Every booking must pick an assignee explicitly."}
            </p>
          </div>
          <button onClick={handleToggle} disabled={toggling} className={`mc-btn ${autoAssign ? "mc-btn-green" : "mc-btn-outline"}`}>
            {toggling ? "Saving…" : autoAssign ? "Turn OFF" : "Turn ON"}
          </button>
        </div>
      </section>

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
        <Card title="Book new appointment" sub={`Pick a patient${autoAssign ? ", an assignee (or leave it for auto-assign)" : " and an assignee"}, and a free time slot.`}>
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
            <Field label={`${assigneeLabel} ${autoAssign ? "(optional — auto-assign)" : "*"}`}>
              <select
                className="mc-select"
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">{autoAssign ? "Auto-assign" : `— Select ${assigneeLabel.toLowerCase()} —`}</option>
                {staff.map((d) => (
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
                disabled={!!form.assigneeId && !form.date}
              >
                {!form.assigneeId && autoAssign ? (
                  <>
                    <option value="09:00">Auto (first free slot that day)</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </>
                ) : availableSlots.length === 0 ? (
                  <option value="">Select assignee & date first</option>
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
                {typeOptions.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Reason for visit">
              <input className="mc-input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. Blood sample collection" />
            </Field>
          </div>

          <Btn color="green" onClick={handleSubmit}><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><CalendarDays size={18} aria-hidden="true" />Book Appointment</span></Btn>
        </Card>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>
            {filter === "all" ? "All appointments" : `${filter} appointments`} ({filteredAppointments.length})
          </h2>
        </div>
        {filteredAppointments.length === 0 ? (
          <Empty text="No appointments found" icon={<CalendarDays size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>{assigneeLabel}</th>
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
        <Link href={schedulerHref} className="mc-btn mc-btn-primary">
          <CalendarDays size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Calendar Scheduler
        </Link>
      </div>
    </div>
  )
}
