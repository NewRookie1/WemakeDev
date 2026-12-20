"use client"

import { useState, useEffect, useMemo } from "react"
import { PageHead, Stat, Empty, PriorityBadge } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { AppIcon } from "@/components/icon"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { notifySuccess, notifyError, confirmAction } from "@/lib/alert"
import { usePoller } from "@/lib/use-poller"
import { RefreshCw, Zap, Hourglass, Users, Search, Send } from "lucide-react"

const ALL_FLOORS = "__all__"

export default function AllocatorHubPage() {
  const [allPatients, setAllPatients] = useState<any[]>([])
  const [beds, setBeds] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  // Ward dropdown selection: ward name + floor filter.
  const [wardSel, setWardSel] = useState<string>("")
  const [floorSel, setFloorSel] = useState<string>(ALL_FLOORS)
  // Right panel: admitted vs waiting list + search.
  const [listTab, setListTab] = useState<"admitted" | "waiting">("admitted")
  const [q, setQ] = useState("")
  // Waiting patient picked for manual placement (then click a green bed).
  const [selectedWaitingId, setSelectedWaitingId] = useState<string | null>(null)
  // Patient detail sheet.
  const [sheetPatient, setSheetPatient] = useState<any | null>(null)
  const [sheetLoading, setSheetLoading] = useState(false)
  // Last successful refresh (Phase D: "updated Ns ago" label, poller untouched).
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const [nowTick, setNowTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])
  const agoSec = updatedAt == null ? null : Math.max(0, Math.floor(((nowTick || updatedAt) - updatedAt) / 1000))
  const [sheetCases, setSheetCases] = useState<any[]>([])
  const [sheetRx, setSheetRx] = useState<any[]>([])
  const [sheetReports, setSheetReports] = useState<any[]>([])

  const fetchData = async () => {
    try {
      const [patientsRes, bedsRes, wardsRes] = await Promise.all([
        fetch("/api/patients?limit=200"),
        fetch("/api/beds?limit=200"),
        fetch("/api/wards?limit=200"),
      ])
      const patientsData = patientsRes.ok ? await patientsRes.json() : { patients: [] }
      const bedsData = bedsRes.ok ? await bedsRes.json() : { beds: [] }
      const wardsData = wardsRes.ok ? await wardsRes.json() : { wards: [] }
      setAllPatients(patientsData.patients || [])
      setBeds(bedsData.beds || [])
      setWards(wardsData.wards || [])
      setUpdatedAt(Date.now())
      // Signature for backoff: lengths + status mix (cheap, no full compare).
      const sig = {
        p: (patientsData.patients || []).length,
        b: (bedsData.beds || []).map((x: any) => x.status).join(","),
        w: (wardsData.wards || []).length,
      }
      setLoading(false)
      return sig
    } catch {
      // keep current state
    }
    setLoading(false)
    return undefined
  }

  // Phase C: shared poller — pauses when hidden, backs off when unchanged.
  // First tick runs on mount (immediate), so no separate initial fetch.
  usePoller(fetchData, { intervalMs: 5000 })

  const waiting = useMemo(
    () => allPatients.filter((p: any) => !p.assigned).sort((a: any, b: any) => a.priority - b.priority),
    [allPatients],
  )
  const admitted = useMemo(
    () => allPatients.filter((p: any) => p.assigned).sort((a: any, b: any) => a.priority - b.priority),
    [allPatients],
  )
  const freeBeds = useMemo(() => beds.filter((b: any) => b.status === "available"), [beds])
  const occupiedBeds = useMemo(() => beds.filter((b: any) => b.status === "occupied"), [beds])

  // Floors present per ward (from beds + ward record), wards as dropdown titles.
  const wardGroups = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const w of wards) {
      if (!map.has(w.name)) map.set(w.name, new Set())
      if (w.floor !== undefined && w.floor !== null && String(w.floor) !== "") map.get(w.name)!.add(String(w.floor))
    }
    const orphanFloors = new Map<string, Set<string>>()
    for (const b of beds) {
      const name = b.ward || "Other"
      if (!map.has(name)) {
        if (!orphanFloors.has(name)) orphanFloors.set(name, new Set())
        if (b.floor !== undefined && b.floor !== null && String(b.floor) !== "") orphanFloors.get(name)!.add(String(b.floor))
      } else if (b.floor !== undefined && b.floor !== null && String(b.floor) !== "") {
        map.get(name)!.add(String(b.floor))
      }
    }
    for (const [name, floors] of orphanFloors) map.set(name, floors)
    return [...map.entries()].map(([name, floors]) => ({ name, floors: [...floors].sort() }))
  }, [wards, beds])

  // Default to the first ward that has beds.
  useEffect(() => {
    if (!wardSel && wardGroups.length > 0) {
      const withBeds = wardGroups.find((g) => beds.some((b: any) => (b.ward || "Other") === g.name))
      setWardSel((withBeds || wardGroups[0]).name)
      setFloorSel(ALL_FLOORS)
    }
  }, [wardGroups, beds, wardSel])

  const visibleBeds = useMemo(
    () =>
      beds
        .filter((b: any) => (b.ward || "Other") === wardSel)
        .filter((b: any) => floorSel === ALL_FLOORS || String(b.floor ?? "") === floorSel)
        .sort((a: any, b: any) => String(a.bedNumber).localeCompare(String(b.bedNumber), undefined, { numeric: true })),
    [beds, wardSel, floorSel],
  )

  const patientOf = (patientId: string) => allPatients.find((x: any) => x.patientId === patientId)
  const nameOf = (patientId: string) => patientOf(patientId)?.name || patientId
  const bedOfPatient = (patientId: string) => beds.find((b: any) => b.patientId === patientId && b.status === "occupied")

  const listSource = listTab === "admitted" ? admitted : waiting
  const needle = q.trim().toLowerCase()
  const filteredList = needle
    ? listSource.filter(
        (p: any) => p.name?.toLowerCase().includes(needle) || p.patientId?.toLowerCase().includes(needle),
      )
    : listSource

  const handleAutoAssign = async () => {
    setAssigning(true)
    try {
      const res = await fetch("/api/allocator", { method: "POST" })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`Bed ${data.bed.bedNumber} assigned!`)
      } else {
        await notifyError(data.message)
      }
      fetchData()
    } catch {
      await notifyError("Could not reach the server.")
    }
    setAssigning(false)
  }

  const handleBedClick = async (bed: any) => {
    if (bed.status === "occupied") {
      const occupant = patientOf(bed.patientId)
      openSheet(occupant || { patientId: bed.patientId, name: bed.patientId })
      return
    }
    if (bed.status !== "available") {
      await notifyError(`Bed ${bed.bedNumber} is ${bed.status} and cannot take a patient.`)
      return
    }
    const picked = allPatients.find((p: any) => p._id === selectedWaitingId)
    if (!picked) {
      await notifyError("Pick a waiting patient from the right panel first, then click a green bed.")
      return
    }
    const ok = await confirmAction(`Place ${picked.name} in bed ${bed.bedNumber}?`, {
      confirmLabel: "Yes, assign",
      details: [
        { label: "Who", value: `${picked.name} (${picked.patientId})` },
        { label: "Where", value: `Bed ${bed.bedNumber} · ${bed.ward}${bed.floor ? ` · Floor ${bed.floor}` : ""}` },
      ],
    })
    if (!ok) return
    try {
      const res = await fetch("/api/allocator/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: picked._id, bedId: bed._id }),
      })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`Bed ${bed.bedNumber} assigned to ${picked.name}!`)
        setSelectedWaitingId(null)
      } else {
        await notifyError(data.message || "Could not assign this bed.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    fetchData()
  }

  const handleDischarge = async (bed: any) => {
    const patientName = nameOf(bed.patientId)
    const ok = await confirmAction(`Discharge ${patientName}? The bed becomes free for the next patient.`, {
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
    setSheetPatient(null)
    fetchData()
  }

  const openSheet = async (p: any) => {
    setSheetPatient(p)
    setSheetLoading(true)
    setSheetCases([])
    setSheetRx([])
    setSheetReports([])
    try {
      const pid = p._id || p.patientId
      const [cRes, rRes, tRes] = await Promise.all([
        fetch(`/api/cases?patientId=${encodeURIComponent(pid)}&limit=200`),
        fetch(`/api/prescriptions?patientId=${encodeURIComponent(pid)}&limit=200`),
        fetch(`/api/test-reports?patientId=${encodeURIComponent(pid)}&limit=200`),
      ])
      const cData = cRes.ok ? await cRes.json() : { cases: [] }
      const rData = rRes.ok ? await rRes.json() : { prescriptions: [] }
      const tData = tRes.ok ? await tRes.json() : { testReports: [] }
      setSheetCases(cData.cases || [])
      setSheetRx(rData.prescriptions || [])
      setSheetReports(tData.testReports || [])
    } catch {
      // keep empty sections
    }
    setSheetLoading(false)
  }

  if (loading) {
    return <PageSkeleton />;
  }

  const sheetBed = sheetPatient ? bedOfPatient(sheetPatient.patientId) : null
  const latestCase = sheetCases[0]

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Bed Allocator"
        sub="Wards, free beds, assigning and occupancy — all in one board"
        actions={
          <div className="mc-actions">
            <button
              onClick={handleAutoAssign}
              disabled={assigning || waiting.length === 0 || freeBeds.length === 0}
              className="mc-btn mc-btn-primary"
            >
              {assigning ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Hourglass size={16} aria-hidden="true" />Processing…
                </span>
              ) : (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Zap size={18} aria-hidden="true" />Auto Assign Next Patient
                </span>
              )}
            </button>
            <button onClick={fetchData} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
            <span className="mc-sub tnum" aria-live="polite" style={{ alignSelf: "center" }}>
              {agoSec == null ? "Live" : `Updated ${agoSec}s ago`}
            </span>
          </div>
        }
      />

      <div className="mc-grid-auto">
        <Stat label={<><strong>L1</strong> Critical waiting</>} value={waiting.filter((p) => p.priority === 1).length} color="#dc2626" icon={<AppIcon name="queue" size={24} tile={48} />} />
        <Stat label="L2–L3 waiting" value={waiting.filter((p) => p.priority === 2 || p.priority === 3).length} color="#d97706" icon={<AppIcon name="shifts" size={24} tile={48} />} />
        <Stat label="Beds free" value={freeBeds.length} color="#16a34a" icon={<AppIcon name="beds" size={24} tile={48} />} />
        <Stat label="Beds occupied" value={occupiedBeds.length} color="#64748b" icon={<AppIcon name="occupancy" size={24} tile={48} />} />
      </div>

      <div className="mc-card" style={{ padding: 18 }}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
          {/* Bed board */}
          <div style={{ flex: "3 1 480px", minWidth: 0 }}>
            <div className="mc-actions" style={{ justifyContent: "flex-start", gap: 12, flexWrap: "wrap" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 220, flex: "1 1 240px", maxWidth: 340 }}>
                <span className="mc-kv-label">Ward · Floor</span>
                <select
                  className="mc-input"
                  aria-label="Select ward and floor"
                  value={`${wardSel}::${floorSel}`}
                  onChange={(e) => {
                    const [w, f] = e.target.value.split("::")
                    setWardSel(w)
                    setFloorSel(f)
                  }}
                >
                  {wardGroups.map((g) => {
                    const bedsInWard = beds.filter((b: any) => (b.ward || "Other") === g.name)
                    return (
                      <optgroup key={g.name} label={g.name}>
                        <option value={`${g.name}::${ALL_FLOORS}`}>
                          All floors — {bedsInWard.length} beds
                        </option>
                        {g.floors.map((f) => {
                          const n = bedsInWard.filter((b: any) => String(b.floor ?? "") === f).length
                          return (
                            <option key={f} value={`${g.name}::${f}`}>
                              Floor {f} — {n} beds
                            </option>
                          )
                        })}
                      </optgroup>
                    )
                  })}
                </select>
              </label>
              <div className="mc-sub" style={{ alignSelf: "flex-end", paddingBottom: 8 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginRight: 12 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: "#16a34a", display: "inline-block" }} /> Available
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginRight: 12 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: "#dc2626", display: "inline-block" }} /> Occupied
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: "#94a3b8", display: "inline-block" }} /> Other
                </span>
              </div>
            </div>

            {selectedWaitingId && (
              <div className="mc-sub" style={{ margin: "10px 0 0", fontWeight: 700, color: "#1d4ed8" }}>
                Placing {nameOf(allPatients.find((p: any) => p._id === selectedWaitingId)?.patientId || "")} — click a green bed to assign, or click the patient again to cancel.
              </div>
            )}

            <div style={{ marginTop: 14 }}>
              {visibleBeds.length === 0 ? (
                <Empty text="No beds in this ward" icon={<AppIcon name="beds" size={40} tile={72} />} />
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 10 }}>
                  {visibleBeds.map((b: any) => {
                    const free = b.status === "available"
                    const blocked = !free && b.status !== "occupied"
                    const occupant = b.status === "occupied" ? patientOf(b.patientId) : null
                    return (
                      <button
                        key={b._id}
                        onClick={() => handleBedClick(b)}
                        className={free ? "bed-cell bed-cell-free" : b.status === "occupied" ? "bed-cell bed-cell-occupied" : "bed-cell bed-cell-other"}
                        title={
                          b.status === "occupied"
                            ? `${nameOf(b.patientId)} (${b.patientId}) — view details`
                            : free
                              ? `Bed ${b.bedNumber} · free — click to assign`
                              : `Bed ${b.bedNumber} · ${b.status}`
                        }
                        style={{
                          borderRadius: 12,
                          padding: "10px 6px",
                          background: free ? "#f0fdf4" : b.status === "occupied" ? "#fef2f2" : "#f1f5f9",
                          border: free ? "1.5px solid #86efac" : b.status === "occupied" ? "1.5px solid #fca5a5" : "1.5px solid #cbd5e1",
                          cursor: blocked ? "not-allowed" : "pointer",
                          textAlign: "center",
                        }}
                      >
                        <AppIcon name="beds" size={22} tile={40} />
                        <div className="bed-num tnum" style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f172a", marginTop: 6 }}>{b.bedNumber}</div>
                        {b.status === "occupied" ? (
                            <div style={{ fontSize: "0.7rem", lineHeight: 1.4, marginTop: 4 }}>
                            <div className="occupant-name" style={{ fontWeight: 800, color: "#991b1b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {occupant?.name || "—"}
                            </div>
                            <div className="mc-code" style={{ fontSize: "0.65rem" }}>{b.patientId}</div>
                          </div>
                        ) : (
                          <div className={free ? "bed-sub bed-sub-free" : "bed-sub"} style={{ fontSize: "0.7rem", fontWeight: 700, marginTop: 4, color: free ? "#166534" : "#64748b" }}>
                            {free ? "Free" : b.status}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Patient panel */}
          <div className="patient-panel" style={{ flex: "1 1 260px", minWidth: 250, borderLeft: "1px solid #eef2f7", paddingLeft: 16 }}>
            <div className="mc-actions" style={{ gap: 8 }}>
              {(["admitted", "waiting"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setListTab(t)}
                  className="mc-btn list-tab"
                  data-active={listTab === t}
                  style={{
                    flex: "1 1 0",
                    background: listTab === t ? "#0f172a" : "#EBEAF1",
                    color: listTab === t ? "#fff" : "#0f172a",
                    border: listTab === t ? "none" : "1.5px solid #e2e8f0",
                    fontWeight: 800,
                  }}
                >
                  {t === "admitted" ? `Admitted (${admitted.length})` : `Waiting (${waiting.length})`}
                </button>
              ))}
            </div>
            <span style={{ position: "relative", display: "block", marginTop: 10 }}>
              <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: 0.55 }} />
              <input
                className="mc-input"
                aria-label="Search patients by name or ID"
                placeholder="Search name or ID…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ paddingLeft: 34 }}
              />
            </span>
            <div style={{ marginTop: 10, maxHeight: 520, overflowY: "auto" }}>
              {filteredList.length === 0 ? (
                <Empty text={needle ? "No match" : listTab === "admitted" ? "Nobody admitted" : "Nobody waiting"} icon={<Users size={40} aria-hidden="true" />} />
              ) : (
                filteredList.map((p: any) => {
                  const picked = selectedWaitingId === p._id
                  const bed = listTab === "admitted" ? bedOfPatient(p.patientId) : null
                  return (
                    <button
                      key={p._id}
                      onClick={() => {
                        if (listTab === "waiting") {
                          setSelectedWaitingId((s) => (s === p._id ? null : p._id))
                        } else {
                          openSheet(p)
                        }
                      }}
                      title={listTab === "waiting" ? "Click to pick for a bed, then click a green bed" : "View full details"}
                      className="plist-row"
                      data-picked={picked}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        background: picked ? "#eff6ff" : "#EBEAF1",
                        borderWidth: picked ? "1.5px" : "0px",
                        borderStyle: "solid",
                        borderColor: picked ? "#3b82f6" : "transparent",
                        borderBottomWidth: "1px",
                        borderBottomStyle: "solid",
                        borderBottomColor: "#eef2f7",
                        padding: "10px 4px",
                        cursor: "pointer",
                        borderRadius: picked ? 10 : 0,
                      }}
                    >
                      <div className="plist-name" style={{ fontWeight: 800, color: "#0f172a" }}>
                        {p.name} <span className="mc-code">{p.patientId}</span>
                      </div>
                      <div className="mc-sub" style={{ fontSize: "0.82rem", marginTop: 2 }}>
                        {p.condition}
                        {bed ? ` · Bed ${bed.bedNumber}` : ""}
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <PriorityBadge level={p.priority} />
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Patient detail sheet */}
      <Sheet open={!!sheetPatient} onOpenChange={(o) => { if (!o) setSheetPatient(null) }}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{sheetPatient?.name || "Patient"}</SheetTitle>
            <SheetDescription>
              {sheetPatient?.patientId} · {sheetPatient?.condition || "No condition noted"}
            </SheetDescription>
          </SheetHeader>
          {sheetLoading ? (
            <div style={{ padding: "24px 16px" }}>
              <Empty text="Loading record…" icon={<Hourglass size={40} aria-hidden="true" />} />
            </div>
          ) : (
            <div className="mc-stack" style={{ padding: "0 16px 16px" }}>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Identity</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginTop: 8, fontSize: "0.9rem" }}>
                  <span><span className="mc-kv-label">Patient ID</span><span className="mc-code">{sheetPatient?.patientId}</span></span>
                  <span><span className="mc-kv-label">Age / Gender</span><strong>{sheetPatient?.age ?? "—"} / {sheetPatient?.gender ?? "—"}</strong></span>
                  <span><span className="mc-kv-label">Blood</span><strong>{sheetPatient?.bloodType || "—"}</strong></span>
                  <span><span className="mc-kv-label">Phone</span><strong>{sheetPatient?.phone || "—"}</strong></span>
                  <span><span className="mc-kv-label">Priority</span><span><PriorityBadge level={sheetPatient?.priority ?? 4} showLabel /></span></span>
                  <span><span className="mc-kv-label">Bed</span><strong>{sheetBed ? `${sheetBed.bedNumber} · ${sheetBed.ward}` : "Not admitted"}</strong></span>
                </div>
              </section>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Diagnosis {latestCase ? "" : "(none yet)"}</h3>
                {latestCase && (
                  <div style={{ marginTop: 8, fontSize: "0.9rem" }}>
                    <strong>{latestCase.diagnosis}</strong>
                    {latestCase.symptoms?.length > 0 && <div className="mc-sub">{latestCase.symptoms.join(", ")}</div>}
                    {latestCase.notes && <div style={{ marginTop: 4 }}>{latestCase.notes}</div>}
                  </div>
                )}
              </section>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Allergies</h3>
                <div style={{ marginTop: 8, fontSize: "0.9rem" }}>
                  {(latestCase?.allergies?.length ?? 0) > 0 ? latestCase.allergies.join(", ") : "None recorded"}
                </div>
              </section>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Prescriptions ({sheetRx.length})</h3>
                {sheetRx.length === 0 ? (
                  <div className="mc-sub" style={{ marginTop: 4 }}>No prescriptions</div>
                ) : (
                  sheetRx.slice(0, 5).map((r: any) => (
                    <div key={r._id} style={{ marginTop: 8, fontSize: "0.9rem", borderBottom: "1px solid #eef2f7", paddingBottom: 8 }}>
                      <strong>{r.doctorName || "Doctor"}</strong> <span className="mc-sub">· {r.status}</span>
                      {(r.medications || []).slice(0, 4).map((m: any, i: number) => (
                        <div key={i} className="mc-sub">{m.name} — {m.dosage} · {m.frequency} · {m.duration}</div>
                      ))}
                    </div>
                  ))
                )}
              </section>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Test reports ({sheetReports.length})</h3>
                {sheetReports.length === 0 ? (
                  <div className="mc-sub" style={{ marginTop: 4 }}>No test reports</div>
                ) : (
                  sheetReports.slice(0, 5).map((t: any) => (
                    <div key={t._id} style={{ marginTop: 8, fontSize: "0.9rem", borderBottom: "1px solid #eef2f7", paddingBottom: 8 }}>
                      <strong>{t.testName}</strong> <span className="mc-sub">· {t.status}{t.priority ? ` · ${t.priority}` : ""}</span>
                      {(t.results || []).slice(0, 4).map((res: any, i: number) => (
                        <div key={i} className="mc-sub">{res.parameter}: {res.value} {res.unit || ""} ({res.status})</div>
                      ))}
                    </div>
                  ))
                )}
              </section>
              <section>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>Case history ({sheetCases.length})</h3>
                {sheetCases.length === 0 ? (
                  <div className="mc-sub" style={{ marginTop: 4 }}>No case files yet</div>
                ) : (
                  sheetCases.slice(0, 8).map((c: any) => (
                    <div key={c._id} style={{ marginTop: 8, fontSize: "0.9rem", borderBottom: "1px solid #eef2f7", paddingBottom: 8 }}>
                      <strong>{c.diagnosis || "Undiagnosed"}</strong> <span className="mc-sub">· {c.status}</span>
                      <div className="mc-sub">{c.createdAt ? new Date(c.createdAt).toLocaleString() : ""} · Dr. {c.doctorName || "—"}</div>
                    </div>
                  ))
                )}
              </section>
              <div className="mc-actions" style={{ marginTop: 4 }}>
                {sheetBed && (
                  <button onClick={() => handleDischarge(sheetBed)} className="mc-btn mc-btn-red">
                    Discharge from Bed {sheetBed.bedNumber}
                  </button>
                )}
                {sheetPatient && !sheetPatient.assigned && (
                  <button
                    onClick={() => {
                      setSelectedWaitingId(sheetPatient._id)
                      setSheetPatient(null)
                      setListTab("waiting")
                    }}
                    className="mc-btn mc-btn-primary"
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Send size={16} aria-hidden="true" />Pick for a bed
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
