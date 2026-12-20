"use client"

import { useState, useEffect } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError, confirmAction } from "@/lib/alert"
import { Plus, Save, Hourglass, Hospital, Siren } from "lucide-react"

const EMPTY_FORM = { name: "", type: "normal", floor: 1, capacity: 10, description: "" }
const TYPES = [
  { value: "emergency", label: "Emergency" },
  { value: "icu", label: "ICU" },
  { value: "normal", label: "Normal (General)" },
  { value: "consultation", label: "Consultation" },
]

export default function AdminWardsPage() {
  const [wards, setWards] = useState<any[]>([])
  const [bedCounts, setBedCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [wardsRes, bedsRes] = await Promise.all([fetch("/api/wards?all=true&limit=200"), fetch("/api/beds?limit=200")])
      const wardsData = await wardsRes.json()
      const bedsData = await bedsRes.json()
      setWards(wardsData.wards || [])
      const counts: Record<string, number> = {}
      ;(bedsData.beds || []).forEach((b: any) => {
        counts[b.ward] = (counts[b.ward] || 0) + 1
      })
      setBedCounts(counts)
    } catch {
      // keep current state
    }
    setLoading(false)
  }

  const startAdd = () => {
    setForm({ ...EMPTY_FORM })
    setEditingId(null)
    setShowForm(true)
  }

  const startEdit = (ward: any) => {
    setForm({
      name: ward.name,
      type: ward.type,
      floor: ward.floor,
      capacity: ward.capacity,
      description: ward.description || "",
    })
    setEditingId(ward._id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      await notify("Give the ward a name first.")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/wards", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(editingId ? `"${form.name}" updated!` : `"${form.name}" added!`)
        setShowForm(false)
        setEditingId(null)
        fetchData()
      } else {
        await notifyError(data.message || "Could not save. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setSaving(false)
  }

  const handleDelete = async (ward: any) => {
    const beds = bedCounts[ward.name] || 0
    const ok = await confirmAction(
      beds > 0
        ? `Cannot remove "${ward.name}" yet — move its ${beds} bed(s) elsewhere first.`
        : `Remove "${ward.name}" permanently?`,
      {
        confirmLabel: beds > 0 ? "Understood" : "Yes, remove",
        details: [
          { label: "Ward", value: `${ward.name} (Floor ${ward.floor})` },
          { label: "Type", value: ward.type },
          { label: "Beds", value: String(beds) },
        ],
      }
    )
    if (!ok || beds > 0) return
    try {
      const res = await fetch(`/api/wards?id=${ward._id}`, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`"${ward.name}" removed.`)
        // Update the dropdown options immediately (don't wait for refetch),
        // and clear the form if it was showing the deleted ward.
        setWards((prev: any[]) => prev.filter((w: any) => w._id !== ward._id))
        if (editingId === ward._id || form.name === ward.name) {
          setForm({ name: "", type: "normal", floor: 1, capacity: 10, description: "" })
          setEditingId(null)
          setShowForm(false)
        }
        fetchData()
      } else {
        await notifyError(data.message || "Could not remove. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
  }

  const toggleActive = async (ward: any) => {
    try {
      const res = await fetch("/api/wards", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ward._id, active: !ward.active }),
      })
      const data = await res.json()
      if (data.success) fetchData()
      else await notifyError(data.message || "Could not update.")
    } catch {
      await notifyError("Could not reach the server.")
    }
  }

  if (loading) {
    return <PageSkeleton stats={false} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Wards & Departments"
        sub={`${wards.length} ward(s) · add, rename, or remove them freely`}
        actions={
          <button onClick={() => (showForm ? setShowForm(false) : startAdd())} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Ward</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 16px" }}>{editingId ? "Edit ward" : "New ward"}</h2>
          <div className="mc-form-grid" style={{ marginBottom: 16 }}>
            <Field label="Ward name *">
              <input
                className="mc-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. General Ward C"
              />
            </Field>
            <Field label="Type">
              <select className="mc-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Floor">
              <input
                className="mc-input"
                type="number"
                min={0}
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
              />
            </Field>
          </div>
          <div className="mc-form-grid-2" style={{ marginBottom: 20 }}>
            <Field label="Bed capacity">
              <input
                className="mc-input"
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              />
            </Field>
            <Field label="Description">
              <input
                className="mc-input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Near the east elevator"
              />
            </Field>
          </div>
          <button onClick={handleSave} disabled={saving} className="mc-btn mc-btn-green">
            {saving ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Saving…</span> : editingId ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Save size={18} aria-hidden="true" />Save Changes</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add Ward</span>}
          </button>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>All wards ({wards.length})</h2>
          <p>Renaming a ward automatically moves its beds along</p>
        </div>
        {wards.length === 0 ? (
          <Empty text="No wards yet" hint="Add your first ward above." icon={<Hospital size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Floor</th>
                  <th>Capacity</th>
                  <th>Beds</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {wards.map((ward: any) => (
                  <tr key={ward._id} style={!ward.active ? { opacity: 0.55 } : undefined}>
                    <td style={{ fontWeight: 700 }}>{ward.name}</td>
                    <td style={{ textTransform: "capitalize" }}>{ward.type === "emergency" ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Siren size={16} aria-hidden="true" />{ward.type}</span> : ward.type}</td>
                    <td>{ward.floor}</td>
                    <td>{ward.capacity}</td>
                    <td>{bedCounts[ward.name] || 0}</td>
                    <td>
                      <span className={`mc-badge ${ward.active ? "mc-badge-green" : "mc-badge-gray"}`}>
                        {ward.active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="mc-actions">
                        <button
                          onClick={() => startEdit(ward)}
                          className="mc-btn mc-btn-outline"
                          style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => toggleActive(ward)}
                          className="mc-btn mc-btn-gray"
                          style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}
                        >
                          {ward.active ? "Hide" : "Show"}
                        </button>
                        <button
                          onClick={() => handleDelete(ward)}
                          className="mc-btn mc-btn-red"
                          style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}
                        >
                          Remove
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
