"use client"

import { useState } from "react"
import { Empty, Field } from "@/components/common"
import { notify, notifySuccess, notifyError, confirmAction } from "@/lib/alert"
import { superAddFacility, superUpdateFacility, superRemoveFacility } from "./actions"
import { Plus, Save, Hourglass, Hospital, CircleCheck, Dices, Eye, EyeOff, Pencil } from "lucide-react"

const TYPE_BADGE: Record<string, string> = {
  hospital: "mc-badge mc-badge-blue",
  clinic: "mc-badge mc-badge-green",
  lab: "mc-badge mc-badge-amber",
}

const EMPTY_FORM = { name: "", type: "hospital" as "hospital" | "clinic" | "lab" }

export default function FacilityClient({
  initialFacilities,
  stats,
}: {
  initialFacilities: any[]
  stats: { totalBeds: number; totalUsers: number }
}) {
  const [facilities, setFacilities] = useState(initialFacilities)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [editing, setEditing] = useState<any>(null)
  const [editForm, setEditForm] = useState({ name: "", type: "hospital" as "hospital" | "clinic" | "lab", active: true })
  const [showMpin, setShowMpin] = useState(false)
  const [lastMpin, setLastMpin] = useState<{ name: string; mpin: string } | null>(null)

  const refreshRow = (updated: any) =>
    setFacilities((prev: any[]) => prev.map((f: any) => (f._id === updated._id ? { ...f, ...updated } : f)))

  const handleAdd = async () => {
    if (!form.name.trim()) {
      await notify("Give the facility a name first.")
      return
    }
    setSaving(true)
    try {
      const { id, mpin } = await superAddFacility(form.name, form.type)
      setFacilities((prev: any[]) => [
        { _id: id, name: form.name.trim(), facilityType: form.type, role: "receptionist", mpin, active: true, createdAt: new Date().toISOString() },
        ...prev,
      ])
      setLastMpin({ name: form.name.trim(), mpin })
      setForm({ ...EMPTY_FORM })
      setShowForm(false)
    } catch (e) {
      await notifyError(e instanceof Error ? e.message : "Could not add facility.")
    }
    setSaving(false)
  }

  const startEdit = (f: any) => {
    setEditing(f)
    setEditForm({ name: f.name, type: f.facilityType, active: f.active !== false })
    setShowMpin(false)
  }

  const handleEditSave = async () => {
    if (!editing || !editForm.name.trim()) {
      await notify("Name cannot be empty.")
      return
    }
    setSaving(true)
    try {
      const typeChanged = editForm.type !== editing.facilityType
      const { mpin } = await superUpdateFacility(editing._id, {
        name: editForm.name,
        type: editForm.type,
        active: editForm.active,
      })
      refreshRow({ ...editing, name: editForm.name.trim(), facilityType: editForm.type, active: editForm.active, mpin: mpin ?? editing.mpin })
      setSelected((prev: any) => (prev && prev._id === editing._id ? { ...prev, name: editForm.name.trim(), facilityType: editForm.type, active: editForm.active, mpin: mpin ?? prev.mpin } : prev))
      if (mpin) setLastMpin({ name: editForm.name.trim(), mpin })
      if (typeChanged) await notify(`Type changed — a new ${editForm.type === "hospital" ? "6" : "4"}-digit MPIN was issued.`)
      setEditing(null)
    } catch (e) {
      await notifyError(e instanceof Error ? e.message : "Could not save.")
    }
    setSaving(false)
  }

  const handleRegenerate = async (f: any) => {
    const ok = await confirmAction(`Issue a brand-new MPIN for ${f.name}? The old one stops working immediately.`, {
      confirmLabel: "Yes, new MPIN",
      details: [
        { label: "Facility", value: f.name },
        { label: "Type", value: f.facilityType },
      ],
    })
    if (!ok) return
    try {
      const { mpin } = await superUpdateFacility(f._id, { regenerateMpin: true })
      if (mpin) {
        refreshRow({ ...f, mpin })
        setSelected((prev: any) => (prev && prev._id === f._id ? { ...prev, mpin } : prev))
        setLastMpin({ name: f.name, mpin })
      }
    } catch (e) {
      await notifyError(e instanceof Error ? e.message : "Could not regenerate.")
    }
  }

  const handleRemove = async (f: any) => {
    const ok = await confirmAction(`Remove ${f.name} permanently? Its staff login stops working.`, {
      confirmLabel: "Yes, remove",
      details: [
        { label: "Facility", value: `${f.name} (${f.facilityType})` },
        { label: "MPIN", value: f.mpin ? `••••${String(f.mpin).slice(-1)}` : "—" },
      ],
    })
    if (!ok) return
    try {
      await superRemoveFacility(f._id)
      setFacilities((prev: any[]) => prev.filter((x: any) => x._id !== f._id))
      if (selected?._id === f._id) setSelected(null)
      await notifySuccess(`"${f.name}" removed.`)
    } catch (e) {
      await notifyError(e instanceof Error ? e.message : "Could not remove.")
    }
  }

  return (
    <div className="mc-stack">
      {lastMpin && (
        <div className="mc-alert mc-alert-green" role="alert">
          <strong><CircleCheck size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />MPIN for {lastMpin.name}: <span className="mc-code" style={{ fontSize: "1.15rem" }}>{lastMpin.mpin}</span></strong>
          <br />
          Save it now — it will be hidden later.
          <div className="mc-actions" style={{ marginTop: 10 }}>
            <button onClick={() => setLastMpin(null)} className="mc-btn mc-btn-green" style={{ minHeight: 38 }}>
              Got it
            </button>
          </div>
        </div>
      )}

      <div className="mc-actions">
        <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
          {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Facility</span>}
        </button>
        <span className="mc-sub">Platform totals: {stats.totalBeds} beds · {stats.totalUsers} users</span>
      </div>

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 16px" }}>New facility</h2>
          <div className="mc-form-grid-2" style={{ marginBottom: 20 }}>
            <Field label="Facility name *">
              <input
                className="mc-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Apollo Hospital"
              />
            </Field>
            <Field label="Type (sets MPIN length)">
              <select className="mc-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
                <option value="hospital">Hospital — 6-digit MPIN</option>
                <option value="clinic">Clinic — 4-digit MPIN</option>
                <option value="lab">Lab — 4-digit MPIN</option>
              </select>
            </Field>
          </div>
          <button onClick={handleAdd} disabled={saving} className="mc-btn mc-btn-green">
            {saving ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Adding…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><CircleCheck size={18} aria-hidden="true" />Add Facility</span>}
          </button>
        </section>
      )}

      <div className="mc-grid-2">
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Facilities ({facilities.length})</h2>
            <p>Tap one to see full details</p>
          </div>
          <div style={{ maxHeight: 560, overflowY: "auto" }}>
            {facilities.length === 0 ? (
              <Empty text="No facilities yet" hint="Add your first one above." icon={<Hospital size={40} aria-hidden="true" />} />
            ) : (
              facilities.map((f: any) => (
                <div
                  key={f._id}
                  onClick={() => {
                    setSelected(f)
                    setEditing(null)
                    setShowMpin(false)
                  }}
                  className="mc-clickable"
                  style={{
                    padding: "14px 18px",
                    borderBottom: "1px solid #eef2f7",
                    background: selected?._id === f._id ? "#eff6ff" : "#EBEAF1",
                  }}
                >
                  <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                    <strong style={{ fontSize: "1.02rem" }}>{f.name}</strong>
                    <span className={TYPE_BADGE[f.facilityType] ?? "mc-badge mc-badge-gray"}>{f.facilityType}</span>
                  </div>
                  <p className="mc-sub" style={{ marginTop: 4 }}>
                    MPIN ••••{f.mpin ? String(f.mpin).slice(-1) : "–"} · {f.active === false ? "Hidden" : "Active"}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Details</h2>
            <p>{selected ? `Everything about ${selected.name}` : "Pick a facility on the left"}</p>
          </div>
          <div style={{ padding: 22 }}>
            {!selected ? (
              <Empty text="Nothing selected" icon={<Hourglass size={40} aria-hidden="true" />} />
            ) : editing && editing._id === selected._id ? (
              <div className="mc-stack">
                <Field label="Name *">
                  <input className="mc-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                </Field>
                <div className="mc-form-grid-2">
                  <Field label="Type">
                    <select className="mc-select" value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value as any })}>
                      <option value="hospital">Hospital</option>
                      <option value="clinic">Clinic</option>
                      <option value="lab">Lab</option>
                    </select>
                  </Field>
                  <Field label="Visible to staff?">
                    <select
                      className="mc-select"
                      value={editForm.active ? "yes" : "no"}
                      onChange={(e) => setEditForm({ ...editForm, active: e.target.value === "yes" })}
                    >
                      <option value="yes">Active</option>
                      <option value="no">Hidden</option>
                    </select>
                  </Field>
                </div>
                <p className="mc-sub">Changing hospital ↔ clinic/lab issues a new MPIN automatically (different length).</p>
                <div className="mc-actions">
                  <button onClick={handleEditSave} disabled={saving} className="mc-btn mc-btn-green">
                    {saving ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Saving…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Save size={18} aria-hidden="true" />Save Changes</span>}
                  </button>
                  <button onClick={() => setEditing(null)} className="mc-btn mc-btn-outline">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mc-stack">
                <div>
                  <h2 style={{ margin: 0 }}>{selected.name}</h2>
                  <div className="mc-actions" style={{ marginTop: 6 }}>
                    <span className={TYPE_BADGE[selected.facilityType] ?? "mc-badge mc-badge-gray"}>{selected.facilityType}</span>
                    <span className={`mc-badge ${selected.active === false ? "mc-badge-gray" : "mc-badge-green"}`}>
                      {selected.active === false ? "Hidden" : "Active"}
                    </span>
                  </div>
                </div>

                <div className="mc-kv">
                  <div>
                    <div className="mc-kv-label">Record ID</div>
                    <p className="mc-kv-value"><span className="mc-code">{selected._id}</span></p>
                  </div>
                  <div>
                    <div className="mc-kv-label">Login role</div>
                    <p className="mc-kv-value" style={{ textTransform: "capitalize" }}>{selected.role || "receptionist"}</p>
                  </div>
                  <div>
                    <div className="mc-kv-label">Added on</div>
                    <p className="mc-kv-value">{selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "—"}</p>
                  </div>
                  <div>
                    <div className="mc-kv-label">Last change</div>
                    <p className="mc-kv-value">{selected.updatedAt ? new Date(selected.updatedAt).toLocaleString() : "—"}</p>
                  </div>
                </div>

                <div className="mc-card mc-card-pad" style={{ background: "#f8fafc" }}>
                  <span className="mc-kv-label">Staff login MPIN</span>
                  <p style={{ fontSize: "1.4rem", fontWeight: 800, letterSpacing: "0.2em", margin: "6px 0 10px" }}>
                    {showMpin ? selected.mpin || "—" : selected.mpin ? `••••${String(selected.mpin).slice(-1)}` : "—"}
                  </p>
                  <div className="mc-actions">
                    <button onClick={() => setShowMpin(!showMpin)} className="mc-btn mc-btn-outline" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      {showMpin ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><EyeOff size={16} aria-hidden="true" />Hide</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Eye size={16} aria-hidden="true" />Reveal</span>}
                    </button>
                    <button onClick={() => handleRegenerate(selected)} className="mc-btn mc-btn-amber" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      <Dices size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />New MPIN
                    </button>
                  </div>
                </div>

                <div className="mc-actions">
                  <button onClick={() => startEdit(selected)} className="mc-btn mc-btn-primary">
                    <Pencil size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} />Modify
                  </button>
                  <button onClick={() => handleRemove(selected)} className="mc-btn mc-btn-red">
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
