"use client"

import { useState } from "react"
import { addFacility, removeFacility, resetMpin, removeDoctor } from "./actions"
import { Empty } from "@/components/common"
import { confirmAction } from "@/lib/alert"
import { Plus, Hourglass, Hospital, Stethoscope, CircleCheck } from "lucide-react"

export default function FacilityManagerClient({ initialFacilities, initialDoctors }: any) {
  const [facilities, setFacilities] = useState(initialFacilities)
  const [doctors, setDoctors] = useState(initialDoctors)

  const [newFacilityName, setNewFacilityName] = useState("")
  const [newFacilityType, setNewFacilityType] = useState<"hospital" | "clinic" | "lab">("hospital")
  const [loading, setLoading] = useState(false)

  const [newMpinAlert, setNewMpinAlert] = useState<{ name: string; mpin: string } | null>(null)

  const handleAddFacility = async () => {
    if (!newFacilityName.trim()) return
    setLoading(true)
    const mpin = await addFacility(newFacilityName, newFacilityType)
    setNewMpinAlert({ name: newFacilityName, mpin })
    setNewFacilityName("")
    // Optimistic update
    setFacilities([...facilities, { _id: Math.random().toString(), name: newFacilityName, facilityType: newFacilityType, mpin }])
    setLoading(false)
  }

  const handleResetMpin = async (f: any) => {
    const ok = await confirmAction(`Reset the login MPIN for ${f.name}? The old one stops working immediately.`, {
      confirmLabel: "Yes, reset it",
      details: [
        { label: "Facility", value: f.name },
        { label: "Type", value: f.facilityType || "—" },
      ],
    })
    if (!ok) return
    const mpin = await resetMpin(f._id, f.facilityType)
    setNewMpinAlert({ name: f.name, mpin })
    setFacilities(facilities.map((x: any) => (x._id === f._id ? { ...x, mpin } : x)))
  }

  const handleRemoveFacility = async (f: any) => {
    const ok = await confirmAction(`Remove ${f.name} permanently? This cannot be undone.`, {
      confirmLabel: "Yes, remove",
      details: [
        { label: "Facility", value: f.name },
        { label: "Type", value: f.facilityType || "—" },
      ],
    })
    if (!ok) return
    await removeFacility(f._id)
    setFacilities(facilities.filter((x: any) => x._id !== f._id))
  }

  const handleRemoveDoctor = async (d: any) => {
    const ok = await confirmAction(`Remove Dr. ${d.name} permanently? They will lose access.`, {
      confirmLabel: "Yes, remove",
      details: [{ label: "Who", value: `${d.name} (${d.email || d.specialization || d.role})` }],
    })
    if (!ok) return
    await removeDoctor(d._id)
    setDoctors(doctors.filter((x: any) => x._id !== d._id))
  }

  return (
    <div className="mc-stack">
      {newMpinAlert && (
        <div className="mc-alert mc-alert-green" role="alert">
          <strong><CircleCheck size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />MPIN for {newMpinAlert.name}: <span className="mc-code" style={{ fontSize: "1.1rem" }}>{newMpinAlert.mpin}</span></strong>
          <br />
          Save it now — it will be hidden later.
          <div className="mc-actions" style={{ marginTop: 10 }}>
            <button onClick={() => setNewMpinAlert(null)} className="mc-btn mc-btn-green" style={{ minHeight: 38 }}>
              Got it
            </button>
          </div>
        </div>
      )}

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 4px" }}>Add a new facility</h2>
        <p className="mc-sub" style={{ marginBottom: 16 }}>Hospitals get a 6-digit MPIN · clinics & labs get 4 digits</p>
        <div className="mc-actions">
          <input
            className="mc-input"
            style={{ maxWidth: 340 }}
            value={newFacilityName}
            onChange={(e) => setNewFacilityName(e.target.value)}
            placeholder="e.g. Apollo Hospital"
          />
          <select className="mc-select" style={{ width: "auto" }} value={newFacilityType} onChange={(e) => setNewFacilityType(e.target.value as any)}>
            <option value="hospital">Hospital (6 digits)</option>
            <option value="clinic">Clinic (4 digits)</option>
            <option value="lab">Lab (4 digits)</option>
          </select>
          <button disabled={loading || !newFacilityName.trim()} onClick={handleAddFacility} className="mc-btn mc-btn-primary">
            {loading ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Adding…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Facility</span>}
          </button>
        </div>
      </section>

      <div className="mc-grid-2">
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Facilities ({facilities.length})</h2>
            <p>MPINs are masked — reset to issue a new one</p>
          </div>
          <div style={{ maxHeight: 480, overflowY: "auto" }}>
            {facilities.length === 0 ? (
              <Empty text="No facilities yet" icon={<Hospital size={40} aria-hidden="true" />} />
            ) : (
              facilities.map((f: any) => (
                <div key={f._id} className="mc-actions" style={{ justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid #eef2f7" }}>
                  <div>
                    <strong>{f.name}</strong>
                    <div className="mc-actions" style={{ marginTop: 4 }}>
                      <span className="mc-badge mc-badge-gray">{f.facilityType}</span>
                      <span className="mc-sub">MPIN •••{f.mpin ? f.mpin.slice(-1) : "–"}</span>
                    </div>
                  </div>
                  <div className="mc-actions">
                    <button onClick={() => handleResetMpin(f)} className="mc-btn mc-btn-outline" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      Reset MPIN
                    </button>
                    <button onClick={() => handleRemoveFacility(f)} className="mc-btn mc-btn-red" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Doctors ({doctors.length})</h2>
            <p>Medical staff accounts</p>
          </div>
          <div style={{ maxHeight: 480, overflowY: "auto" }}>
            {doctors.length === 0 ? (
              <Empty text="No doctors yet" hint="Add them under Staff Accounts." icon={<Stethoscope size={40} aria-hidden="true" />} />
            ) : (
              doctors.map((d: any) => (
                <div key={d._id} className="mc-actions" style={{ justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid #eef2f7" }}>
                  <div>
                    <strong>{d.name}</strong>
                    <p className="mc-sub">{d.email || d.specialization || d.role}</p>
                  </div>
                  <button onClick={() => handleRemoveDoctor(d)} className="mc-btn mc-btn-red" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
