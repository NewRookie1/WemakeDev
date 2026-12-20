"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Empty } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError } from "@/lib/alert"
import { RefreshCw, History, Hourglass, Users, Bed, Check } from "lucide-react"
import { HandIcon } from "@/components/icons"

export default function TransferPage() {
  const [beds, setBeds] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [newWard, setNewWard] = useState("")
  const [newBed, setNewBed] = useState("")
  const [availableBedsInWard, setAvailableBedsInWard] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [transferHistory, setTransferHistory] = useState<any[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (newWard) {
      const available = beds.filter((b: any) => b.ward === newWard && b.status === "available")
      setAvailableBedsInWard(available)
      setNewBed("")
    }
  }, [newWard, beds])

  const fetchData = async () => {
    setLoading(true)
    const [bedsRes, wardsRes, patientsRes] = await Promise.all([
      fetch("/api/beds?limit=200"),
      fetch("/api/wards?limit=200"),
      fetch("/api/patients?limit=200"),
    ])
    const bedsData = await bedsRes.json()
    const wardsData = await wardsRes.json()
    const patientsData = await patientsRes.json()

    setBeds(bedsData.beds || [])
    setWards(wardsData.wards || [])
    setPatients(patientsData.patients || [])
    setLoading(false)
  }

  const getOccupiedBeds = () => beds.filter((b: any) => b.status === "occupied")
  const getWardInfo = (wardName: string) => wards.find((w: any) => w.name === wardName)

  const handlePatientSelect = (bed: any) => {
    const patient = patients.find((p: any) => p.patientId === bed.patientId)
    setSelectedPatient({ ...patient, currentBed: bed })
  }

  const handleTransfer = async () => {
    if (!selectedPatient || !newWard || !newBed) {
      await notify("Pick a patient, a new ward, and a new bed first.")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/allocator/transfer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: selectedPatient.patientId, newWard, newBedId: newBed }),
      })
      const data = await res.json()
      if (data.success) {
        setTransferHistory([
          {
            patientId: selectedPatient.patientId,
            patientName: selectedPatient.name,
            fromWard: selectedPatient.currentBed.ward,
            fromBed: selectedPatient.currentBed.bedNumber,
            toWard: newWard,
            toBed: availableBedsInWard.find((b: any) => b._id === newBed)?.bedNumber,
            transferredAt: new Date().toISOString(),
          },
          ...transferHistory,
        ])
        await notifySuccess(`${selectedPatient.name} moved to ${newWard}!`)
        setSelectedPatient(null)
        setNewWard("")
        setNewBed("")
        fetchData()
      } else {
        await notifyError(data.message || "Transfer failed. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setLoading(false)
  }

  const getWardBedCount = (wardName: string) => {
    const wardBeds = beds.filter((b: any) => b.ward === wardName)
    return {
      available: wardBeds.filter((b: any) => b.status === "available").length,
      occupied: wardBeds.filter((b: any) => b.status === "occupied").length,
      total: wardBeds.length,
    }
  }

  if (loading && beds.length === 0) {
    return <PageSkeleton stats={false} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Ward Transfer"
        sub="Move a patient from one ward to another in 3 steps"
        actions={
          <>
            <button onClick={() => setShowHistory(!showHistory)} className={`mc-btn ${showHistory ? "mc-btn-primary" : "mc-btn-gray"}`}>
              {showHistory ? "Hide History" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><History size={16} aria-hidden="true" />History</span>}
            </button>
            <button onClick={fetchData} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
          </>
        }
      />

      <div className="mc-grid-auto">
        {wards.map((ward: any) => {
          const counts = getWardBedCount(ward.name)
          return (
            <div key={ward._id} className="mc-stat">
              <div>
                <p className="mc-stat-label">{ward.name}</p>
                <p style={{ fontSize: "1.3rem", fontWeight: 800, margin: "6px 0 0" }}>
                  <span style={{ color: "#16a34a" }}>{counts.available} free</span>
                  {" · "}
                  <span style={{ color: "#dc2626" }}>{counts.occupied} used</span>
                </p>
                <p className="mc-sub" style={{ fontSize: "0.85rem" }}>{ward.type.toUpperCase()}</p>
              </div>
            </div>
          )
        })}
      </div>

      {showHistory && transferHistory.length > 0 && (
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Recent transfers</h2>
          </div>
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {transferHistory.map((h, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>
                      {h.patientName} <span className="mc-code">{h.patientId}</span>
                    </td>
                    <td>
                      {h.fromWard} · Bed {h.fromBed}
                    </td>
                    <td>
                      {h.toWard} · Bed {h.toBed}
                    </td>
                    <td>{new Date(h.transferredAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="mc-grid-2">
        <section className="mc-card">
          <div className="mc-card-head">
            <h2><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><HandIcon size={18} aria-hidden="true" />Step 1 · Pick a patient</span></h2>
            <p>Everyone currently in a bed</p>
          </div>
          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {getOccupiedBeds().length === 0 ? (
              <Empty text="No occupied beds" icon={<Bed size={40} aria-hidden="true" />} />
            ) : (
              getOccupiedBeds().map((bed: any) => {
                const patient = patients.find((p: any) => p.patientId === bed.patientId)
                const wardInfo = getWardInfo(bed.ward)
                const selected = selectedPatient?.currentBed?._id === bed._id
                return (
                  <div
                    key={bed._id}
                    onClick={() => handlePatientSelect(bed)}
                    className="mc-clickable pick-row"
                    data-selected={selected}
                    style={{
                      padding: "14px 18px",
                      borderBottom: "1px solid #eef2f7",
                      backgroundColor: selected ? "#eff6ff" : "#EBEAF1",
                      borderLeft: selected ? "5px solid #2563eb" : "5px solid transparent",
                    }}
                  >
                    <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                      <strong>{patient?.name || bed.patientId}</strong>
                      <span className="mc-badge mc-badge-gray">{wardInfo?.type || "—"}</span>
                    </div>
                    <p className="mc-sub" style={{ marginTop: 4 }}>
                      {bed.ward} · Bed {bed.bedNumber}
                      {patient ? ` · P${patient.priority} ${patient.condition}` : ""}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </section>

        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Step 2 & 3 · New ward & bed</h2>
            <p>Choose where the patient moves to</p>
          </div>
          <div className="mc-card-pad">
            {!selectedPatient ? (
              <Empty text="Pick a patient first" hint="Click anyone in the left list." icon={<Users size={40} aria-hidden="true" />} />
            ) : (
              <div className="mc-stack">
                <div className="mc-alert mc-alert-blue" style={{ margin: 0 }}>
                  <strong>Moving:</strong> {selectedPatient.name} <span className="mc-code">{selectedPatient.patientId}</span>
                  <br />
                  <strong>Now:</strong> {selectedPatient.currentBed.ward} · Bed {selectedPatient.currentBed.bedNumber}
                </div>
                <label className="mc-field">
                  <span className="mc-label">New ward</span>
                  <select className="mc-select" value={newWard} onChange={(e) => setNewWard(e.target.value)}>
                    <option value="">— Select ward —</option>
                    {wards
                      .filter((w: any) => w.name !== selectedPatient.currentBed.ward)
                      .map((ward: any) => {
                        const counts = getWardBedCount(ward.name)
                        return (
                          <option key={ward._id} value={ward.name} disabled={counts.available === 0}>
                            {ward.name} {counts.available > 0 ? `(${counts.available} free)` : "(Full)"}
                          </option>
                        )
                      })}
                  </select>
                </label>
                {newWard && (
                  <label className="mc-field">
                    <span className="mc-label">New bed</span>
                    <select className="mc-select" value={newBed} onChange={(e) => setNewBed(e.target.value)}>
                      <option value="">— Select bed —</option>
                      {availableBedsInWard.map((bed: any) => (
                        <option key={bed._id} value={bed._id}>
                          Bed {bed.bedNumber} {bed.features?.length ? `· ${bed.features.join(", ")}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button onClick={handleTransfer} disabled={!newWard || !newBed || loading} className="mc-btn mc-btn-green mc-btn-block">
                  {loading ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Moving…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={16} aria-hidden="true" />Transfer Patient</span>}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="mc-actions">
        <Link href="/allocator" className="mc-btn mc-btn-primary">
          ← Bed Allocator
        </Link>
      </div>
    </div>
  )
}
