"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Empty, PriorityBadge } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError, confirmAction } from "@/lib/alert"
import { Search, Zap, Bed, Users, Hourglass, UserRound, Stethoscope, ClipboardList, X, Check } from "lucide-react"
import { HandIcon } from "@/components/icons"

type SubTab = "pick" | "free" | "used"

const WARD_TYPE_STYLE: Record<string, { bg: string; fg: string; label: string }> = {
  emergency: { bg: "#fee2e2", fg: "#dc2626", label: "Emergency" },
  icu: { bg: "#ede9fe", fg: "#7c3aed", label: "ICU" },
  normal: { bg: "#dcfce7", fg: "#16a34a", label: "General" },
  consultation: { bg: "#dbeafe", fg: "#2563eb", label: "Consultation" },
}

const timeAgo = (iso?: string) => {
  if (!iso) return "—"
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 0) return "—"
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`
  const days = Math.floor(hrs / 24)
  return days === 1 ? "1 day ago" : `${days} days ago`
}

const fmtDate = (iso?: string) => {
  if (!iso) return "—"
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="mc-kv-label">{label}</div>
      <div style={{ fontWeight: 600, marginTop: 2 }}>{value ?? "—"}</div>
    </div>
  )
}

export default function AllocatorAssignPage() {
  const [patients, setPatients] = useState<any[]>([])
  const [allPatients, setAllPatients] = useState<any[]>([])
  const [beds, setBeds] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [diagnosisBy, setDiagnosisBy] = useState<Record<string, string>>({})
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [selectedBed, setSelectedBed] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [tab, setTab] = useState<SubTab>("pick")
  const [query, setQuery] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<number | null>(null)
  const [wardFilter, setWardFilter] = useState<string>("all")

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [patientsRes, bedsRes, wardsRes, casesRes] = await Promise.all([
        fetch("/api/patients?limit=200"),
        fetch("/api/beds?limit=200"),
        fetch("/api/wards?limit=200"),
        fetch("/api/cases?limit=200"),
      ])
      const patientsData = patientsRes.ok ? await patientsRes.json() : { patients: [] }
      const bedsData = bedsRes.ok ? await bedsRes.json() : { beds: [] }
      const wardsData = wardsRes.ok ? await wardsRes.json() : { wards: [] }
      const casesData = casesRes.ok ? await casesRes.json() : { cases: [] }
      const all = patientsData.patients || []
      setAllPatients(all)
      setPatients(all.filter((p: any) => !p.assigned).sort((a: any, b: any) => a.priority - b.priority))
      setBeds(bedsData.beds || [])
      setWards(wardsData.wards || [])
      // latest diagnosis per patient (cases come back oldest-first)
      const map: Record<string, string> = {}
      for (const c of casesData.cases || []) {
        const key = String(c.patientId?._id ?? c.patientId ?? "")
        if (key && c.diagnosis) map[key] = c.diagnosis
      }
      setDiagnosisBy(map)
    } catch {
      // keep current state
    }
    setLoading(false)
  }

  const freeBeds = beds.filter((b: any) => b.status === "available")
  const occupiedBeds = beds.filter((b: any) => b.status === "occupied")

  const patientOf = (humanCode: string) => allPatients.find((x: any) => x.patientId === humanCode)
  const nameOf = (patientId: string) => patientOf(patientId)?.name || patientId
  const wardOf = (wardName: string) => wards.find((w: any) => w.name === wardName)

  const filteredPatients = patients.filter((p: any) => {
    if (priorityFilter !== null && p.priority !== priorityFilter) return false
    if (query) {
      const q = query.toLowerCase()
      const hit =
        p.name?.toLowerCase().includes(q) ||
        p.patientId?.toLowerCase().includes(q) ||
        p.condition?.toLowerCase().includes(q) ||
        p.phone?.includes(q)
      if (!hit) return false
    }
    return true
  })

  const filteredFreeBeds = freeBeds.filter((b: any) => wardFilter === "all" || b.ward === wardFilter)

  const pickBedFromWard = (bed: any) => {
    setSelectedBed(bed)
    setTab("pick")
    document.getElementById("assign-steps")?.scrollIntoView({ behavior: "smooth" })
  }

  const handleManualAssign = async () => {
    if (!selectedPatient || !selectedBed) {
      await notify("Pick one patient and one bed first.")
      return
    }
    setAssigning(true)
    try {
      const res = await fetch("/api/allocator/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: selectedPatient._id, bedId: selectedBed._id }),
      })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`${selectedPatient.name} got a bed!`, {
          details: [
            { label: "Who", value: `${selectedPatient.name} (${selectedPatient.patientId})` },
            { label: "Where", value: `Bed ${selectedBed.bedNumber} · ${selectedBed.ward}, Floor ${selectedBed.floor}` },
          ],
        })
        setSelectedPatient(null)
        setSelectedBed(null)
        fetchData()
      } else {
        await notifyError(data.message || "Could not assign. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setAssigning(false)
  }

  const handleAutoAssign = async () => {
    setAssigning(true)
    try {
      const res = await fetch("/api/allocator", { method: "POST" })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`Bed ${data.bed.bedNumber} assigned!`)
        fetchData()
      } else {
        await notifyError(data.message)
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setAssigning(false)
  }

  const handleDischarge = async (bed: any) => {
    const patientName = nameOf(bed.patientId)
    const ok = await confirmAction(`Discharge ${patientName}? The bed becomes free.`, {
      confirmLabel: "Yes, discharge",
      details: [
        { label: "Who", value: `${patientName} (${bed.patientId})` },
        { label: "Where", value: `Bed ${bed.bedNumber} · ${bed.ward}` },
      ],
    })
    if (!ok) return
    await fetch(`/api/beds/${bed._id}/discharge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: bed.patientId }),
    })
    fetchData()
  }

  if (loading) {
    return <PageSkeleton stats={false} />;
  }

  const tabs: { key: SubTab; title: string; accent: string; count: string | null }[] = [
    { key: "pick", title: "Pick & Assign", accent: "#2563eb", count: `${patients.length} waiting` },
    { key: "free", title: "Free Beds", accent: "#16a34a", count: `${freeBeds.length} free` },
    { key: "used", title: "Occupied Beds", accent: "#d97706", count: `${occupiedBeds.length} used` },
  ]

  return (
    <div className="mc-page mc-stack" id="assign-steps">
      <PageHead
        title="Assign a Bed"
        sub="Automatic (critical first) or pick patient + bed yourself"
        actions={
          <button
            onClick={handleAutoAssign}
            disabled={assigning || patients.length === 0 || freeBeds.length === 0}
            className="mc-btn mc-btn-primary"
          >
            {assigning ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Processing…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Zap size={18} aria-hidden="true" />Auto Assign Next Patient</span>}
          </button>
        }
      />

      <div className="mc-card" style={{ padding: 10 }}>
        <div className="mc-actions" role="tablist" aria-label="Assign sections" style={{ gap: 8 }}>
          {tabs.map((t) => {
            const active = tab === t.key
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className="mc-btn"
                style={{
                  flex: "1 1 0",
                  minWidth: 140,
                  background: active ? t.accent : "#EBEAF1",
                  color: active ? "#fff" : "#0f172a",
                  border: active ? "none" : "1.5px solid #e2e8f0",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: 2,
                  padding: "12px 10px",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: "1rem" }}>{t.title}</span>
                {t.count && (
                  <span
                    style={{
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      background: active ? "rgba(255,255,255,0.22)" : `${t.accent}14`,
                      color: active ? "#fff" : t.accent,
                      padding: "2px 12px",
                      borderRadius: 999,
                    }}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {tab === "pick" && (
        <>
          <div className="mc-grid-2">
            <section className="mc-card">
              <div className="mc-card-head">
                <h2><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><HandIcon size={18} aria-hidden="true" />Step 1 · Pick a patient ({filteredPatients.length}/{patients.length})</span></h2>
                <p>Name, condition, diagnosis, vitals — all details</p>
              </div>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #eef2f7", display: "grid", gap: 8 }}>
                <span style={{ position: "relative", display: "block" }}>
                  <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: .55 }} />
                  <input
                    className="mc-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name, ID, condition, phone…"
                    style={{ paddingLeft: 34 }}
                  />
                </span>
                <div className="mc-actions" style={{ gap: 6 }}>
                  {[1, 2, 3, 4].map((l) => (
                    <button
                      key={l}
                      onClick={() => setPriorityFilter(priorityFilter === l ? null : l)}
                      className="mc-btn mc-btn-outline"
                      style={{
                        minHeight: 32,
                        fontSize: "0.8rem",
                        borderColor: priorityFilter === l ? "#2563eb" : undefined,
                        background: priorityFilter === l ? "#eff6ff" : undefined,
                      }}
                    >
                      L{l}
                    </button>
                  ))}
                  {priorityFilter !== null && (
                    <button onClick={() => setPriorityFilter(null)} className="mc-btn mc-btn-ghost" style={{ minHeight: 32, fontSize: "0.8rem" }}>
                      <X size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 4 }} />Clear
                    </button>
                  )}
                </div>
              </div>
              <div style={{ maxHeight: 560, overflowY: "auto" }}>
                {filteredPatients.length === 0 ? (
                  <Empty text={patients.length === 0 ? "Nobody waiting" : "No match for this filter"} icon={<Users size={40} aria-hidden="true" />} />
                ) : (
                  filteredPatients.map((patient) => {
                    const active = selectedPatient?._id === patient._id
                    const diagnosis = diagnosisBy[String(patient._id)]
                    return (
                      <div
                        key={patient._id}
                        onClick={() => setSelectedPatient(patient)}
                        className="mc-clickable pick-row"
                        data-selected={active}
                        style={{
                          padding: "14px 18px",
                          borderBottom: "1px solid #eef2f7",
                          background: active ? "#eff6ff" : "#EBEAF1",
                          borderLeft: active ? "4px solid #2563eb" : "4px solid transparent",
                        }}
                      >
                        <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                          <strong style={{ fontSize: "1.02rem" }}>
                            {patient.name} <span className="mc-code">{patient.patientId}</span>
                          </strong>
                          <PriorityBadge level={patient.priority} />
                        </div>
                        <p style={{ margin: "6px 0 0", fontWeight: 600 }}><Stethoscope size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Due to: {patient.condition || "—"}</p>
                        {diagnosis && (
                          <p className="mc-sub" style={{ margin: "2px 0 0" }}><ClipboardList size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Diagnosis: {diagnosis}</p>
                        )}
                        <div className="mc-form-grid-2" style={{ marginTop: 10, rowGap: 8 }}>
                          <Detail label="Age / Gender" value={`${patient.age ?? "—"} · ${patient.gender ?? "—"}`} />
                          <Detail label="Blood" value={patient.bloodType || "—"} />
                          <Detail label="Phone" value={patient.phone || "—"} />
                          <Detail label="Waiting since" value={`${timeAgo(patient.createdAt)} (${fmtDate(patient.createdAt)})`} />
                        </div>
                        {patient.notes && <p className="mc-sub" style={{ margin: "8px 0 0" }}>{patient.notes}</p>}
                        {patient.emergencyContact?.name && (
                          <p className="mc-sub" style={{ margin: "4px 0 0" }}>
                            {patient.emergencyContact.name} · {patient.emergencyContact.phone || "no phone"}
                            {patient.emergencyContact.relationship ? ` (${patient.emergencyContact.relationship})` : ""}
                          </p>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </section>

            <section className="mc-card">
              <div className="mc-card-head">
                <h2>Step 2 · Pick a bed ({filteredFreeBeds.length} free)</h2>
                <p>Ward, floor, type and features</p>
              </div>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #eef2f7" }}>
                <select className="mc-select" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
                  <option value="all">All wards</option>
                  {wards.map((w: any) => (
                    <option key={w._id} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ maxHeight: 560, overflowY: "auto" }}>
                {filteredFreeBeds.length === 0 ? (
                  <Empty text="No beds free" hint="Free one up under Occupied Beds." icon={<Bed size={40} aria-hidden="true" />} />
                ) : (
                  filteredFreeBeds.map((bed: any) => {
                    const active = selectedBed?._id === bed._id
                    const ward = wardOf(bed.ward)
                    const type = ward?.type ? WARD_TYPE_STYLE[ward.type] : null
                    return (
                      <div
                        key={bed._id}
                        onClick={() => setSelectedBed(bed)}
                        className="mc-clickable pick-bed-row"
                        data-active={active}
                        style={{
                          padding: "14px 18px",
                          borderBottom: "1px solid #eef2f7",
                          background: active ? "#dcfce7" : "#EBEAF1",
                          borderLeft: active ? "4px solid #16a34a" : "4px solid transparent",
                        }}
                      >
                        <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                          <strong style={{ fontSize: "1.02rem" }}>Bed {bed.bedNumber}</strong>
                          {type && (
                            <span className="mc-badge" style={{ background: type.bg, color: type.fg }}>{type.label}</span>
                          )}
                        </div>
                        <div className="mc-form-grid-2" style={{ marginTop: 10, rowGap: 8 }}>
                          <Detail label="Ward" value={bed.ward} />
                          <Detail label="Floor" value={bed.floor ?? "—"} />
                        </div>
                        <p className="mc-sub" style={{ margin: "8px 0 0" }}>
                          {bed.features?.join(" · ") || "Standard bed"}
                          {ward?.features?.length ? ` — ward: ${ward.features.slice(0, 3).join(", ")}` : ""}
                        </p>
                      </div>
                    )
                  })
                )}
              </div>
            </section>
          </div>

          <section className="mc-card mc-card-pad">
            <h2 style={{ margin: "0 0 4px" }}>Step 3 · Confirm</h2>
            <p className="mc-sub" style={{ marginBottom: 14 }}>Check the full pair, then assign.</p>
            <div className="mc-grid-2" style={{ marginBottom: 14 }}>
              <div className="mc-alert mc-alert-blue" style={{ margin: 0 }}>
                <strong><UserRound size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Patient: {selectedPatient ? selectedPatient.name : "— pick left —"}</strong>
                {selectedPatient && (
                  <div style={{ marginTop: 8, display: "grid", gap: 4, fontSize: "0.9rem" }}>
                    <span>ID: <span className="mc-code">{selectedPatient.patientId}</span> · L{selectedPatient.priority} · {selectedPatient.age}y {selectedPatient.gender} · {selectedPatient.bloodType || "blood n/a"}</span>
                    <span><Stethoscope size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Due to: {selectedPatient.condition}</span>
                    {diagnosisBy[String(selectedPatient._id)] && <span><ClipboardList size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Diagnosis: {diagnosisBy[String(selectedPatient._id)]}</span>}
                    <span>Waiting: {timeAgo(selectedPatient.createdAt)} · {selectedPatient.phone}</span>
                  </div>
                )}
              </div>
              <div className="mc-alert mc-alert-green" style={{ margin: 0 }}>
                <strong>Bed: {selectedBed ? selectedBed.bedNumber : "— pick right —"}</strong>
                {selectedBed && (
                  <div style={{ marginTop: 8, display: "grid", gap: 4, fontSize: "0.9rem" }}>
                    <span>{selectedBed.ward} · Floor {selectedBed.floor}</span>
                    <span>{selectedBed.features?.join(" · ") || "Standard bed"}</span>
                  </div>
                )}
              </div>
            </div>
            <button onClick={handleManualAssign} disabled={!selectedPatient || !selectedBed || assigning} className="mc-btn mc-btn-green">
              <Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Assign This Bed
            </button>
          </section>
        </>
      )}

      {tab === "free" && (
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Free beds by ward</h2>
            <p>Where you can place patients today — tap a bed to select it</p>
          </div>
          {freeBeds.length === 0 ? (
            <Empty text="No beds free" hint="Free one up under Occupied Beds." icon={<Bed size={40} aria-hidden="true" />} />
          ) : (
            <div className="mc-grid-3" style={{ padding: 18 }}>
              {wards.map((ward: any) => {
                const free = beds.filter((b: any) => b.ward === ward.name && b.status === "available")
                if (free.length === 0) return null
                const used = beds.filter((b: any) => b.ward === ward.name && b.status === "occupied").length
                const type = ward.type ? WARD_TYPE_STYLE[ward.type] : null
                return (
                  <div key={ward._id} className="mc-card mc-card-pad" style={{ borderLeft: "5px solid #16a34a" }}>
                    <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                      <strong style={{ fontSize: "1.05rem" }}>{ward.name}</strong>
                      {type && (
                        <span className="mc-badge" style={{ background: type.bg, color: type.fg }}>{type.label}</span>
                      )}
                    </div>
                    <p className="mc-sub" style={{ margin: "4px 0 0" }}>
                      Floor {ward.floor} · {used}/{ward.capacity ?? "?"} occupied{ward.features?.length ? ` · ${ward.features.slice(0, 2).join(", ")}` : ""}
                    </p>
                    <div style={{ margin: "8px 0", fontWeight: 800, color: "#16a34a", fontSize: "1.1rem" }}>{free.length} free</div>
                    <div className="mc-actions" style={{ gap: 6, flexWrap: "wrap" }}>
                      {free.map((b: any) => (
                        <button
                          key={b._id}
                          onClick={() => pickBedFromWard(b)}
                          title={`${b.bedNumber} · Floor ${b.floor} · ${b.features?.join(", ") || "Standard"}`}
                          className="mc-btn mc-btn-outline"
                          style={{
                            minHeight: 34,
                            fontSize: "0.82rem",
                            borderColor: selectedBed?._id === b._id ? "#16a34a" : undefined,
                            background: selectedBed?._id === b._id ? "#dcfce7" : undefined,
                          }}
                        >
                          {b.bedNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {tab === "used" && (
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Occupied beds ({occupiedBeds.length})</h2>
            <p>Who is where, since when — tap Discharge to free a bed</p>
          </div>
          {occupiedBeds.length === 0 ? (
            <Empty text="Every bed is free" icon={<Bed size={40} aria-hidden="true" />} />
          ) : (
            <div className="mc-grid-auto" style={{ padding: 18 }}>
              {occupiedBeds.map((bed: any) => {
                const patient = patientOf(bed.patientId)
                const diagnosis = patient ? diagnosisBy[String(patient._id)] : null
                return (
                  <div key={bed._id} className="mc-card mc-card-pad" style={{ borderLeft: "5px solid #dc2626" }}>
                    <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                      <strong style={{ fontSize: "1.05rem" }}>Bed {bed.bedNumber}</strong>
                      <span className="mc-actions" style={{ gap: 6 }}>
                        <span className="mc-badge" style={{ background: "#fee2e2", color: "#dc2626" }}>Occupied</span>
                        {patient && <PriorityBadge level={patient.priority} />}
                      </span>
                    </div>
                    <p style={{ fontWeight: 700, margin: "8px 0 0", fontSize: "1rem" }}>
                      {patient?.name || bed.patientId} {patient && <span className="mc-code">{patient.patientId}</span>}
                    </p>
                    <p style={{ margin: "4px 0 0", fontWeight: 600 }}><Stethoscope size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Due to: {patient?.condition || "—"}</p>
                    {diagnosis && <p className="mc-sub" style={{ margin: "2px 0 0" }}><ClipboardList size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Diagnosis: {diagnosis}</p>}
                    <div className="mc-form-grid-2" style={{ marginTop: 10, rowGap: 8 }}>
                      <Detail label="Ward / Floor" value={`${bed.ward} · F${bed.floor}`} />
                      <Detail label="Age / Gender" value={patient ? `${patient.age ?? "—"} · ${patient.gender ?? "—"}` : "—"} />
                      <Detail label="Phone" value={patient?.phone || "—"} />
                      <Detail label="Admitted" value={patient?.assignedAt ? `${timeAgo(patient.assignedAt)} (${fmtDate(patient.assignedAt)})` : "—"} />
                    </div>
                    <div className="mc-actions" style={{ marginTop: 12 }}>
                      <button onClick={() => handleDischarge(bed)} className="mc-btn mc-btn-red">
                        Discharge
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      <div className="mc-actions">
        <Link href="/allocator" className="mc-btn mc-btn-outline">
          ← Allocator Home
        </Link>
      </div>
    </div>
  )
}
