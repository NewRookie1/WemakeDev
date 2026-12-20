"use client"

import { useState, useEffect, useRef } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { notify } from "@/lib/alert"
import { Search, Plus, Save, Pill, Sunrise, Sun, Moon, X, Check, Hourglass } from "lucide-react"

interface Patient {
  _id: string
  name: string
  patientId: string
}

interface MealOption {
  value: string
  label: string
}

const DEFAULT_MEALS: MealOption[] = [
  { value: "after_meal", label: "After Meal" },
  { value: "before_meal", label: "Before Meal" },
  { value: "with_meal", label: "With Meal" },
  { value: "empty_stomach", label: "Empty Stomach" },
  { value: "as_directed", label: "As Directed" },
]

const COMMON_MEDICATIONS = [
  "Paracetamol", "Ibuprofen", "Amoxicillin", "Metformin", "Omeprazole",
  "Amlodipine", "Metoprolol", "Lisinopril", "Atorvastatin", "Losartan",
  "Ranitidine", "Ciprofloxacin", "Azithromycin", "Cephalexin", "Doxycycline",
  "Prednisone", "Dexamethasone", "Pantoprazole", "Esomeprazole", "Aspirin",
]

const DOSAGE_OPTIONS = ["100mg", "200mg", "250mg", "325mg", "500mg", "650mg", "750mg", "1g"]
const DURATION_OPTIONS = ["3 days", "5 days", "7 days", "10 days", "14 days", "21 days", "1 month", "2 months", "3 months", "Ongoing"]

const RX_STATUS: Record<string, string> = {
  active: "mc-badge mc-badge-green",
  completed: "mc-badge mc-badge-blue",
  cancelled: "mc-badge mc-badge-red",
}

const EMPTY_MED = { name: "", dosage: "", morning: true, afternoon: false, night: false, mealOption: "", customMeal: "", duration: "" }

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [customMealOptions, setCustomMealOptions] = useState<MealOption[]>([])
  const [newMealOption, setNewMealOption] = useState("")
  const searchRef = useRef<HTMLDivElement>(null)
  const [expandedMed, setExpandedMed] = useState<number | null>(0)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    medications: [{ ...EMPTY_MED }],
    notes: "",
  })

  useEffect(() => {
    fetchPrescriptions()
    fetchPatients()
    try {
      const saved = localStorage.getItem("customMealOptions")
      if (saved) setCustomMealOptions(JSON.parse(saved))
    } catch {
      // ignore corrupt storage
    }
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

  const fetchPrescriptions = async () => {
    const res = await fetch("/api/prescriptions?limit=200")
    const data = await res.json()
    setPrescriptions(data.prescriptions || [])
  }

  const fetchPatients = async () => {
    const res = await fetch("/api/patients?limit=200")
    const data = await res.json()
    setPatients(data.patients || [])
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length > 0) {
      const filtered = patients.filter(
        (p) => p.name.toLowerCase().includes(query.toLowerCase()) || p.patientId.toLowerCase().includes(query.toLowerCase())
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

  const addCustomMealOption = () => {
    if (!newMealOption.trim()) return
    const updated = [...customMealOptions, { value: newMealOption.toLowerCase().replace(/\s+/g, "_"), label: newMealOption.trim() }]
    setCustomMealOptions(updated)
    try {
      localStorage.setItem("customMealOptions", JSON.stringify(updated))
    } catch {
      // storage unavailable
    }
    setNewMealOption("")
  }

  const removeCustomMealOption = (value: string) => {
    const updated = customMealOptions.filter((opt) => opt.value !== value)
    setCustomMealOptions(updated)
    try {
      localStorage.setItem("customMealOptions", JSON.stringify(updated))
    } catch {
      // storage unavailable
    }
  }

  const allMealOptions = [...DEFAULT_MEALS, ...customMealOptions]

  const addMedication = () => {
    setForm({ ...form, medications: [...form.medications, { ...EMPTY_MED }] })
    setExpandedMed(form.medications.length)
  }

  const updateMedication = (index: number, field: string, value: any) => {
    const newMeds = [...form.medications]
    newMeds[index] = { ...newMeds[index], [field]: value }
    setForm({ ...form, medications: newMeds })
  }

  const removeMedication = (index: number) => {
    if (form.medications.length > 1) {
      setForm({ ...form, medications: form.medications.filter((_, i) => i !== index) })
    }
  }

  const handleSubmit = async () => {
    if (!selectedPatient) {
      await notify("Pick a patient first.")
      return
    }
    const validMedications = form.medications.filter((m) => m.name.trim() !== "")
    if (validMedications.length === 0) {
      await notify("Add at least one medicine first.")
      return
    }
    setSaving(true)
    try {
      const formattedMedications = validMedications.map((m) => {
      const times = []
      if (m.morning) times.push("Morning")
      if (m.afternoon) times.push("Afternoon")
      if (m.night) times.push("Night")
      return {
        name: m.name,
        dosage: m.dosage,
        frequency: times.length > 0 ? times.join(", ") : "As needed",
        mealOption: m.mealOption || m.customMeal || "",
        duration: m.duration,
      }
    })

    await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        medications: formattedMedications,
        notes: form.notes,
        status: "active",
      }),
    })

    setShowForm(false)
    setForm({ medications: [{ ...EMPTY_MED }], notes: "" })
    setSelectedPatient(null)
    setSearchQuery("")
    fetchPrescriptions()
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/prescriptions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    fetchPrescriptions()
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Prescriptions"
        sub={`${prescriptions.length} prescription(s) · medicines with dosage and timing`}
        actions={
          <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />New Prescription</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 4px" }}>New prescription</h2>
          <p className="mc-sub" style={{ marginBottom: 20 }}>1. Pick patient → 2. Add medicines → 3. Save</p>

          <div style={{ position: "relative", marginBottom: 16 }} ref={searchRef}>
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
          </div>

          <section className="mc-card mc-card-pad" style={{ background: "#f0fdf4", borderColor: "#86efac" }}>
            <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ margin: 0, color: "#166534" }}>Medicines ({form.medications.filter((m) => m.name).length})</h3>
              <button onClick={addMedication} className="mc-btn mc-btn-green" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                <Plus size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Add Medicine
              </button>
            </div>

            {form.medications.map((med, index) => (
              <div key={index} className="mc-card" style={{ marginBottom: 10, overflow: "hidden" }}>
                <div onClick={() => setExpandedMed(expandedMed === index ? null : index)} className="mc-clickable" style={{ padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", background: expandedMed === index ? "#f0fdf4" : "#EBEAF1" }}>
                  <strong style={{ color: "#166534" }}>
                    {med.name || `Medicine #${index + 1}`}
                  </strong>
                  <span className="mc-sub">
                    {[med.dosage, med.duration].filter(Boolean).join(" · ") || "tap to fill"} {expandedMed === index ? "▲" : "▼"}
                  </span>
                </div>

                {expandedMed === index && (
                  <div style={{ padding: 16, borderTop: "1px solid #d1fae5" }} className="mc-stack">
                    <div className="mc-form-grid-2">
                      <Field label="Medicine">
                        <select className="mc-select" value={med.name} onChange={(e) => updateMedication(index, "name", e.target.value)}>
                          <option value="">Select…</option>
                          {COMMON_MEDICATIONS.map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Dosage">
                        <select className="mc-select" value={med.dosage} onChange={(e) => updateMedication(index, "dosage", e.target.value)}>
                          <option value="">Select…</option>
                          {DOSAGE_OPTIONS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    <div>
                      <span className="mc-label">When to take</span>
                      <div className="mc-actions" style={{ marginTop: 6 }}>
                        {([["morning", "Morning", Sunrise], ["afternoon", "Afternoon", Sun], ["night", "Night", Moon]] as const).map(([key, label, Icon]) => (
                          <label key={key} className="mc-btn mc-btn-outline" style={{ cursor: "pointer", borderWidth: 2, borderColor: (med as any)[key] ? "#2563eb" : undefined, background: (med as any)[key] ? "#eff6ff" : undefined }}>
                            <input type="checkbox" checked={(med as any)[key]} onChange={(e) => updateMedication(index, key, e.target.checked)} style={{ width: 18, height: 18 }} />
                            <Icon size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 4 }} />{label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="mc-form-grid-2">
                      <Field label="Meal instruction">
                        <select className="mc-select" value={med.mealOption} onChange={(e) => updateMedication(index, "mealOption", e.target.value)}>
                          <option value="">Select…</option>
                          {allMealOptions.map((opt) => (
                            <option key={opt.value} value={opt.label}>{opt.label}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Duration">
                        <select className="mc-select" value={med.duration} onChange={(e) => updateMedication(index, "duration", e.target.value)}>
                          <option value="">Select…</option>
                          {DURATION_OPTIONS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    {form.medications.length > 1 && (
                      <div>
                        <button onClick={() => removeMedication(index)} className="mc-btn mc-btn-red" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </section>

          <div className="mc-card mc-card-pad" style={{ background: "#f8fafc", marginTop: 16 }}>
            <h3 style={{ margin: "0 0 12px" }}>Meal options</h3>
            <p className="mc-sub" style={{ marginBottom: 12 }}>Add your own instructions (saved in this browser).</p>
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 320 }} value={newMealOption} onChange={(e) => setNewMealOption(e.target.value)} placeholder="e.g. Before breakfast" />
              <button onClick={addCustomMealOption} className="mc-btn mc-btn-green">
                Add
              </button>
            </div>
            {customMealOptions.length > 0 && (
              <div className="mc-actions" style={{ marginTop: 12 }}>
                {customMealOptions.map((opt) => (
                  <span key={opt.value} className="mc-badge mc-badge-blue">
                    {opt.label}{" "}
                    <button onClick={() => removeCustomMealOption(opt.value)} aria-label={`Remove ${opt.label}`} style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626", fontWeight: 800 }}>
                      <X size={14} aria-hidden="true" style={{ verticalAlign: "-2px" }} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 16 }}>
            <Field label="Notes for pharmacist / patient">
              <textarea className="mc-textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Take with plenty of water" />
            </Field>
          </div>

          <div className="mc-actions" style={{ marginTop: 20 }}>
            <button onClick={handleSubmit} disabled={saving} className="mc-btn mc-btn-green">
              {saving ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={18} aria-hidden="true" />Saving…</span> : <><Save size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save Prescription</>}
            </button>
          </div>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>All prescriptions ({prescriptions.length})</h2>
        </div>
        {prescriptions.length === 0 ? (
          <Empty text="No prescriptions yet" icon={<Pill size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Medicines</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((rx) => (
                  <tr key={rx._id}>
                    <td style={{ fontWeight: 600 }}>{rx.patientName}</td>
                    <td>
                      {rx.medications?.map((m: any, i: number) => (
                        <div key={i} style={{ marginBottom: 6 }}>
                          <strong>{m.name}</strong> · {m.dosage}
                          <br />
                          <span className="mc-sub" style={{ fontSize: "0.85rem" }}>
                            {m.frequency}
                            {m.mealOption ? ` (${m.mealOption})` : ""} · {m.duration}
                          </span>
                        </div>
                      ))}
                    </td>
                    <td>{new Date(rx.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={RX_STATUS[rx.status] ?? "mc-badge mc-badge-gray"}>{rx.status}</span>
                    </td>
                    <td>
                      {rx.status === "active" && (
                        <button onClick={() => handleStatusChange(rx._id, "completed")} className="mc-btn mc-btn-green" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                          <Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Complete
                        </button>
                      )}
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
