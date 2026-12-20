"use client"

import { useState, useEffect } from "react"
import { PageHead, Empty, PriorityBadge, StatusBadge, Field } from "@/components/common"
import { TableSkeleton } from "@/components/page-skeleton";
import { AppIcon } from "@/components/icon"
import { Skeleton } from "@/components/ui/skeleton"
import { notify, notifySuccess, notifyError } from "@/lib/alert"
import { Search, RefreshCw, Plus, CircleCheck, Bed, CalendarDays, Hourglass, Users, Check, X } from "lucide-react"

/* Patients page ONLY — accordion behavior, app's existing mc- style.
   Nothing outside this file was touched. */

const EMPTY_FORM = {
  name: "", phone: "", age: "", gender: "male", bloodType: "",
  condition: "", priority: 3, address: "",
  emergencyContactName: "", emergencyContactPhone: "", emergencyContactRelation: "",
  allergies: "", notes: "",
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<any>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [counts, setCounts] = useState({ cases: 0, rx: 0, tests: 0 })
  const [touched, setTouched] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [form, setForm] = useState({ ...EMPTY_FORM })
  // Allocate modal — stays on this page, assigns THIS patient specifically
  const [allocPatient, setAllocPatient] = useState<any>(null)
  const [freeBeds, setFreeBeds] = useState<any[]>([])
  const [allocBedsLoading, setAllocBedsLoading] = useState(false)
  const [allocBedId, setAllocBedId] = useState("")
  const [allocating, setAllocating] = useState(false)
  const [saving, setSaving] = useState(false)

  // Esc closes the allocate overlay (custom fixed div, no radix here).

  const fetchPatients = async () => {
    setLoading(true)
    const res = await fetch("/api/patients?limit=200")
    const data = await res.json()
    const list = data.patients || []
    setPatients(list)
    setLoading(false)
    return list
  }

  useEffect(() => {
    fetchPatients().then((list: any[]) => {
      // Top card starts expanded.
      if (list.length > 0) void openCard(list[0], list)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, [])

  useEffect(() => {
    if (!allocPatient) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeAllocate() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-tied to overlay open
  }, [allocPatient])

  const openCard = async (p: any, list?: any[]) => {
    setExpandedId(p._id)
    setDetailLoading(true)
    setDetail(null)
    try {
      const fresh = list ?? (await (await fetch("/api/patients?limit=200")).json()).patients ?? []
      if (list === undefined) setPatients(fresh)
      const current = (Array.isArray(fresh) ? fresh : []).find((x: any) => x._id === p._id) || p
      setDetail(current)
      const [cr, rxr, trr] = await Promise.all([
        fetch("/api/cases?limit=200").then((r) => r.json()).catch(() => ({ cases: [] })),
        fetch("/api/prescriptions?limit=200").then((r) => r.json()).catch(() => ({ prescriptions: [] })),
        fetch("/api/test-reports?limit=200").then((r) => r.json()).catch(() => ({ testReports: [] })),
      ])
      const mine = (arr: any[]) =>
        arr.filter((x: any) => x.patientId === p._id || x.patientId?._id === p._id || x.patientId === p.patientId).length
      setCounts({
        cases: mine(cr.cases || []),
        rx: mine(rxr.prescriptions || []),
        tests: mine(trr.testReports || []),
      })
    } catch {
      setDetail(p)
    }
    setDetailLoading(false)
  }

  const toggle = (p: any) => {
    setTouched(true)
    if (expandedId === p._id) {
      setExpandedId(null)
      setDetail(null)
    } else {
      void openCard(p)
    }
  }

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.condition) {
      await notify("Please fill in required fields: Name, Phone, and Condition")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        age: parseInt(form.age) || 30,
        gender: form.gender,
        bloodType: form.bloodType || undefined,
        condition: form.condition,
        priority: form.priority,
        address: form.address || undefined,
        emergencyContact: form.emergencyContactName
          ? { name: form.emergencyContactName, phone: form.emergencyContactPhone, relationship: form.emergencyContactRelation }
          : undefined,
        notes: form.notes || undefined,
      }),
    })
    const data = await res.json()
    if (data.success) {
      await notifySuccess("Patient added successfully!")
      setShowForm(false)
      setForm({ ...EMPTY_FORM })
      const list = await fetchPatients()
      if (!touched && list.length > 0) void openCard(list[0], list)
    } else {
      await notifyError(data.message || "Failed to add patient")
    }
    } catch {
      await notifyError("Could not reach the server.")
    } finally {
      setSaving(false)
    }
  }

  const openAllocate = async (p: any) => {
    setAllocPatient(p)
    setAllocBedId("")
    setAllocBedsLoading(true)
    setFreeBeds([])
    try {
      const res = await fetch("/api/beds?limit=200")
      const data = await res.json()
      setFreeBeds((data.beds || []).filter((b: any) => b.status === "available"))
    } catch {
      setFreeBeds([])
    }
    setAllocBedsLoading(false)
  }

  const closeAllocate = () => {
    if (allocating) return
    setAllocPatient(null)
    setAllocBedId("")
    setFreeBeds([])
  }

  const confirmAllocate = async () => {
    if (!allocPatient || !allocBedId) {
      await notifyError("Pick a free bed first.")
      return
    }
    const bed = freeBeds.find((b: any) => b._id === allocBedId)
    setAllocating(true)
    try {
      const res = await fetch("/api/allocator/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: allocPatient._id, bedId: allocBedId }),
      })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`${allocPatient.name} got a bed!`, {
          details: [
            { label: "Who", value: `${allocPatient.name} (${allocPatient.patientId})` },
            ...(bed ? [{ label: "Where", value: `Bed ${bed.bedNumber} · ${bed.ward}, Floor ${bed.floor}` }] : []),
          ],
        })
        const done = allocPatient
        setAllocPatient(null)
        setAllocBedId("")
        setFreeBeds([])
        const list = await fetchPatients()
        // keep the same card open with fresh data so Assigned status shows at once
        if (expandedId === done._id) void openCard(done, list)
      } else {
        await notifyError(data.message || "Could not assign. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setAllocating(false)
  }

  const filteredPatients = patients.filter((p: any) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      p.patientId?.toLowerCase().includes(q) ||
      p.phone.includes(searchTerm)
    const matchesPriority = filterPriority === "all" || p.priority === parseInt(filterPriority)
    return matchesSearch && matchesPriority
  })

  return (
    <div className="mc-page mc-stack">
      <style>{`
        .pa-body { display: grid; grid-template-rows: 0fr; transition: none; }
        .pa-open .pa-body { grid-template-rows: 1fr; }
        .pa-body-in { overflow: hidden; }
        /* Patients page highlight palette — important details in distinct colors */
        .pa-name { color: #0f172a; }
        .pa-hl-name { color: #1d4ed8; }
        .pa-hl-dx { color: #0f766e; }
        .pa-hl-level { color: #b45309; }
        .pa-hl-blood { color: #be123c; }
        .pa-hl-ok { color: #15803d; }
        .pa-hl-wait { color: #b45309; }
        html.dark .pa-name { color: #93c5fd !important; }
        html.dark .pa-hl-name { color: #93c5fd !important; }
        html.dark .pa-hl-dx { color: #5eead4 !important; }
        html.dark .pa-hl-level { color: #fbbf24 !important; }
        html.dark .pa-hl-blood { color: #fda4af !important; }
        html.dark .pa-hl-ok { color: #86efac !important; }
        html.dark .pa-hl-wait { color: #fbbf24 !important; }
        html.dark .alloc-bed[data-picked="false"] { background: #0a2418 !important; border-color: #166534 !important; color: #86efac !important; }
      `}</style>

      <PageHead
        title="Patients"
        sub={`${filteredPatients.length} on record · tap a card for the full file`}
        actions={
          <>
            <button onClick={() => void fetchPatients()} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
            <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
              {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Patient</span>}
            </button>
          </>
        }
      />

      <div className="mc-toolbar">
        <span style={{ position: "relative", display: "block" }}>
          <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: .55 }} />
          <input
            type="text"
            className="mc-input"
            placeholder="Search by name, ID, or phone…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: 34 }}
          />
        </span>
        <select className="mc-select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="all">All priorities</option>
          <option value="1">L1 · Critical</option>
          <option value="2">L2 · High</option>
          <option value="3">L3 · Medium</option>
          <option value="4">L4 · Low</option>
        </select>
      </div>

      {showForm && (
        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit() }}>
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 16px" }}>New patient</h2>
          <div className="mc-form-grid" style={{ marginBottom: 16 }}>
            <Field label="Full name *">
              <input className="mc-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Patient full name" />
            </Field>
            <Field label="Phone *">
              <input className="mc-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
            </Field>
            <Field label="Age">
              <input className="mc-input" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="Age" />
            </Field>
            <Field label="Gender">
              <select className="mc-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Blood type">
              <select className="mc-select" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                <option value="">Select</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Priority *">
              <select className="mc-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) })}>
                <option value={1}>L1 · Critical</option>
                <option value={2}>L2 · High</option>
                <option value={3}>L3 · Medium</option>
                <option value={4}>L4 · Low</option>
              </select>
            </Field>
          </div>
          <div className="mc-stack">
            <Field label="Condition / chief complaint *">
              <input className="mc-input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} placeholder="e.g. High fever for 3 days" />
            </Field>
            <Field label="Address">
              <input className="mc-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Patient address" />
            </Field>
            <div className="mc-form-grid">
              <Field label="Emergency contact">
                <input className="mc-input" value={form.emergencyContactName} onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })} placeholder="Name" />
              </Field>
              <Field label="Contact phone">
                <input className="mc-input" value={form.emergencyContactPhone} onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })} placeholder="Phone" />
              </Field>
              <Field label="Relationship">
                <input className="mc-input" value={form.emergencyContactRelation} onChange={(e) => setForm({ ...form, emergencyContactRelation: e.target.value })} placeholder="e.g. Spouse" />
              </Field>
            </div>
            <Field label="Notes">
              <textarea className="mc-textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes…" />
            </Field>
          </div>
          <div className="mc-actions" style={{ marginTop: 20 }}>
            <button type="submit" disabled={saving} className="mc-btn mc-btn-green">
              {saving ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={18} aria-hidden="true" />Adding…</span> : <><CircleCheck size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Add Patient</>}
            </button>
          </div>
        </section>
        </form>
      )}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filteredPatients.length === 0 ? (
        <section className="mc-card">
          <Empty text="No patients found" hint="Try a different search, or add a new patient above." icon={<Users size={40} aria-hidden="true" />} />
        </section>
      ) : (
        <div className="mc-stack" style={{ gap: 12 }}>
          {filteredPatients.map((p: any) => {
            const isOpen = expandedId === p._id
            const d = isOpen && detail && detail._id === p._id ? detail : p
            return (
              <article
                key={p._id}
                className={`mc-card${isOpen ? " pa-open" : ""}`}
                style={isOpen ? { borderColor: "#2563eb", borderWidth: 2 } : undefined}
              >
                <button
                  onClick={() => toggle(p)}
                  aria-expanded={isOpen}
                  style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}
                >
                  <AppIcon name="patients" size={20} tile={38} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="pa-name" style={{ fontWeight: 800, fontSize: "1.05rem" }}>{p.name}</span>{" "}
                    <span className="mc-code">{p.patientId}</span>
                    <span className="mc-sub" style={{ display: "block", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.condition} · Age {p.age}
                    </span>
                  </span>
                  <PriorityBadge level={p.priority} />
                  <StatusBadge ok={p.assigned} okText="Assigned" noText="Waiting" />
                  <span style={{ color: isOpen ? "#2563eb" : "#94a3b8", fontSize: "1.1rem" }}>{isOpen ? "▾" : "▸"}</span>
                </button>

                <div className="pa-body">
                  <div className="pa-body-in">
                    <div style={{ padding: "0 20px 20px" }}>
                      {detailLoading && isOpen ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }} role="status" aria-label="Loading patient file">
                          <Skeleton style={{ height: 18, width: "70%" }} />
                          <Skeleton style={{ height: 14, width: "45%" }} />
                          <Skeleton style={{ height: 64, width: "100%", borderRadius: 10 }} />
                        </div>
                      ) : (
                        <>
                          <p style={{ margin: "0 0 6px", lineHeight: 1.7 }}>
                            <strong className="pa-hl-name">{d.name}</strong> ({d.patientId}) is a {d.age}-year-old {d.gender} admitted for{" "}
                            <strong className="pa-hl-dx">{d.condition}</strong>, triaged at <strong className="pa-hl-level">Level {d.priority}</strong>
                            {d.bloodType ? (<> with blood type <strong className="pa-hl-blood">{d.bloodType}</strong></>) : ""}. Currently{" "}
                            <strong className={d.assigned ? "pa-hl-ok" : "pa-hl-wait"}>{d.assigned ? "assigned to a bed" : "waiting for a bed"}</strong>.
                          </p>
                          <div className="mc-kv">
                            <div>
                              <div className="mc-kv-label">Phone</div>
                              <p className="mc-kv-value">{d.phone}</p>
                            </div>
                            <div>
                              <div className="mc-kv-label">Blood type</div>
                              <p className={`mc-kv-value${d.bloodType ? " pa-hl-blood" : ""}`}>{d.bloodType || "—"}</p>
                            </div>
                            <div>
                              <div className="mc-kv-label">Address</div>
                              <p className="mc-kv-value">{d.address || "—"}</p>
                            </div>
                            <div>
                              <div className="mc-kv-label">Emergency contact</div>
                              <p className="mc-kv-value">
                                {d.emergencyContact
                                  ? `${d.emergencyContact.name} (${d.emergencyContact.relationship || "—"}) · ${d.emergencyContact.phone}`
                                  : "—"}
                              </p>
                            </div>
                            <div>
                              <div className="mc-kv-label">Records</div>
                              <p className="mc-kv-value">
                                {counts.cases} cases · {counts.rx} Rx · {counts.tests} tests
                              </p>
                            </div>
                            <div>
                              <div className="mc-kv-label">Notes</div>
                              <p className="mc-kv-value">{d.notes || "—"}</p>
                            </div>
                          </div>
                          <div className="mc-actions" style={{ marginTop: 16 }}>
                            <button
                              onClick={() => void openAllocate(d)}
                              disabled={d.assigned}
                              className="mc-btn mc-btn-primary"
                              title={d.assigned ? "Already assigned to a bed" : `Allocate a bed to ${d.name}`}
                            >
                              {d.assigned ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={16} aria-hidden="true" />Already Assigned</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Bed size={18} aria-hidden="true" />Allocate Bed</span>}
                            </button>
                            <a href={`/appointments?patientId=${p._id}`} className="mc-btn mc-btn-green">
                              <CalendarDays size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Book Visit
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {allocPatient && (
        <div
          onClick={closeAllocate}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.55)",
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mc-card mc-card-pad"
            style={{ width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" }}
          >
            <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 4 }}>
              <h2 style={{ margin: 0 }}>Allocate bed</h2>
              <button onClick={closeAllocate} className="mc-btn mc-btn-ghost" style={{ minHeight: 36 }} aria-label="Close">
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <p className="mc-sub" style={{ marginBottom: 14 }}>
              Assigning specifically to <strong>{allocPatient.name}</strong>{" "}
              <span className="mc-code">{allocPatient.patientId}</span> · L{allocPatient.priority} ·{" "}
              {allocPatient.condition}
            </p>

            {allocBedsLoading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(108px, 1fr))", gap: 8 }} role="status" aria-label="Loading free beds">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} style={{ height: 86, borderRadius: 12 }} />
                ))}
              </div>
            ) : freeBeds.length === 0 ? (
              <Empty text="No beds free" hint="Discharge someone from Occupied Beds first." icon={<Bed size={40} aria-hidden="true" />} />
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {Array.from(new Set(freeBeds.map((b: any) => b.ward))).map((wardName: string) => {
                  const inWard = freeBeds.filter((b: any) => b.ward === wardName)
                  return (
                    <div key={wardName}>
                      <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 6 }}>
                        <strong>{wardName}</strong>
                        <span className="mc-badge mc-badge-green">{inWard.length} free</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(108px, 1fr))", gap: 8 }}>
                        {inWard.map((b: any) => {
                          const picked = allocBedId === b._id
                          return (
                            <button
                              key={b._id}
                              onClick={() => setAllocBedId(picked ? "" : b._id)}
                              title={`${b.bedNumber} · Floor ${b.floor} · ${b.features?.join(", ") || "Standard bed"}`}
                              className="alloc-bed"
                              data-picked={picked}
                              style={{
                                cursor: "pointer",
                                borderRadius: 12,
                                padding: "10px 6px",
                                border: picked ? "2.5px solid #16a34a" : "1.5px solid #86efac",
                                background: picked ? "#16a34a" : "#f0fdf4",
                                color: picked ? "#fff" : "#15803d",
                                textAlign: "center",
                              }}
                            >
                              <div style={{ fontSize: "1.3rem" }}>{picked ? "✓" : <AppIcon name="beds" size={18} tile={28} />}</div>
                              <div style={{ fontWeight: 800 }}>{b.bedNumber}</div>
                              <div style={{ fontSize: "0.75rem", opacity: 0.85 }}>
                                Floor {b.floor}
                                {b.features?.length ? ` · ${b.features[0]}` : ""}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="mc-actions" style={{ marginTop: 18 }}>
              <button
                onClick={confirmAllocate}
                disabled={!allocBedId || allocating || freeBeds.length === 0}
                className="mc-btn mc-btn-green"
              >
                {allocating ? "Assigning…" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={16} aria-hidden="true" />Assign to {allocPatient.name.split(" ")[0]}</span>}
              </button>
              <button onClick={closeAllocate} disabled={allocating} className="mc-btn mc-btn-outline">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
