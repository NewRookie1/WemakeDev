"use client"

import { useState, useEffect, useRef } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { notify, notifySuccess, notifyError } from "@/lib/alert"
import { AttachmentViewer, fileToAttachment, sanitizeAttachments, MAX_ATTACHMENTS } from "@/components/report-view"
import { Search, Plus, Upload, FileText, Save, Send, Hourglass, TestTube, Microscope, Check } from "lucide-react"

interface Patient {
  _id: string
  name: string
  patientId: string
}

const EMPTY_RESULT = { parameter: "", value: "", unit: "", referenceRange: "" }
const TEST_TYPES = ["Blood Test", "Urine Test", "X-Ray", "CT Scan", "MRI", "Ultrasound", "ECG", "EEG", "Biopsy", "Culture Test", "Other"]

const TEST_STATUS: Record<string, string> = {
  pending: "mc-badge mc-badge-amber",
  in_progress: "mc-badge mc-badge-blue",
  completed: "mc-badge mc-badge-green",
  cancelled: "mc-badge mc-badge-gray",
}

export default function LabResultsPage() {
  const [reports, setReports] = useState<any[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, typeof EMPTY_RESULT[]>>({})
  const [saving, setSaving] = useState<string | null>(null)
  // Staged paper scans (filed as-is, graphs/diagrams untouched).
  const [queueScans, setQueueScans] = useState<Record<string, any[]>>({})
  const [queueScanUrl, setQueueScanUrl] = useState<Record<string, string>>({})
  const [formScans, setFormScans] = useState<any[]>([])
  const [formScanUrl, setFormScanUrl] = useState("")
  const searchRef = useRef<HTMLDivElement>(null)

  const [form, setForm] = useState({
    testName: "",
    testType: "",
    priority: "normal",
    notes: "",
    results: [{ ...EMPTY_RESULT }],
  })

  useEffect(() => {
    fetchReports()
    fetchPatients()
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

  const fetchReports = async () => {
    const res = await fetch("/api/test-reports?limit=200")
    const data = await res.json()
    setReports(data.testReports || [])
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

  const rowsFor = (id: string) => rows[id] || [{ ...EMPTY_RESULT }]

  const updateRow = (id: string, index: number, field: string, value: string) => {
    const list = [...rowsFor(id)]
    list[index] = { ...list[index], [field]: value }
    setRows({ ...rows, [id]: list })
  }

  const addRow = (id: string) => setRows({ ...rows, [id]: [...rowsFor(id), { ...EMPTY_RESULT }] })

  const removeRow = (id: string, index: number) => {
    const list = rowsFor(id)
    if (list.length > 1) setRows({ ...rows, [id]: list.filter((_, i) => i !== index) })
  }

  // Complete a queued test with the entered values (saved under the patient).
  // A paper scan alone also completes it — graphs stay exactly as filed.
  const completeReport = async (report: any, sendToDoctor: boolean) => {
    const valid = rowsFor(report._id).filter((r) => r.parameter.trim() !== "")
    const scans = queueScans[report._id] || []
    if (valid.length === 0 && scans.length === 0) {
      await notify("Add at least one result row or attach the paper scan first.")
      return
    }
    setSaving(report._id)
    const res = await fetch(`/api/test-reports/${report._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed", results: valid, attachmentsToAdd: scans }),
    })
    const data = await res.json()
    if (!res.ok || !data.success) {
      await notifyError(data.message || "Could not save results.")
      setSaving(null)
      return
    }
    if (sendToDoctor && report.doctorId) {
      const doctorId = typeof report.doctorId === "object" ? report.doctorId._id || report.doctorId.id : report.doctorId
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: doctorId,
          type: "lab_result",
          title: `Results ready: ${report.testName}`,
          message: `${report.patientName}: ${valid.map((r: any) => `${r.parameter} ${r.value}${r.unit ? " " + r.unit : ""}`).join("; ")}`,
          priority: report.priority === "urgent" ? "high" : "medium",
        }),
      })
      await notifySuccess(`Results saved under ${report.patientName} and sent to Dr. ${report.doctorName || "—"}!`)
    } else {
      await notifySuccess(`Results saved under ${report.patientName}!`)
    }
    setExpanded(null)
    setSaving(null)
    setQueueScans({ ...queueScans, [report._id]: [] })
    setQueueScanUrl({ ...queueScanUrl, [report._id]: "" })
    fetchReports()
  }

  const startReport = async (id: string) => {
    await fetch(`/api/test-reports/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "in_progress" }),
    })
    fetchReports()
  }

  // Direct upload: brand-new completed report filed under the patient name,
  // with values and/or the paper scan as-is.
  const handleUpload = async () => {
    if (!selectedPatient || !form.testName) {
      await notify("Pick a patient and name the test first.")
      return
    }
    const valid = form.results.filter((r) => r.parameter.trim() !== "")
    if (valid.length === 0 && formScans.length === 0) {
      await notify("Add at least one result row or attach the paper scan first.")
      return
    }
    setSaving("new")
    const res = await fetch("/api/test-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        testName: form.testName,
        testType: form.testType,
        priority: form.priority,
        notes: form.notes,
        results: valid,
        attachments: formScans,
        status: "completed",
      }),
    })
    const data = await res.json()
    setSaving(null)
    if (!res.ok || !data.success) {
      await notifyError(data.message || "Could not upload results.")
      return
    }
    await notifySuccess(`Results uploaded directly under ${selectedPatient.name}!`)
    setShowForm(false)
    setForm({ testName: "", testType: "", priority: "normal", notes: "", results: [{ ...EMPTY_RESULT }] })
    setFormScans([])
    setFormScanUrl("")
    setSelectedPatient(null)
    setSearchQuery("")
    fetchReports()
  }

  const stageFiles = async (files: FileList | null, key: string | null) => {
    if (!files || files.length === 0) return
    const current = key ? queueScans[key] || [] : formScans
    if (current.length + files.length > MAX_ATTACHMENTS) {
      await notify(`Max ${MAX_ATTACHMENTS} scans per report.`)
      return
    }
    try {
      const done = await Promise.all([...files].map((f) => fileToAttachment(f)))
      if (key) setQueueScans({ ...queueScans, [key]: [...current, ...done] })
      else setFormScans([...current, ...done])
    } catch (e: any) {
      await notifyError(e?.message || "Could not read file.")
    }
  }

  const stageUrl = async (key: string | null) => {
    const url = (key ? queueScanUrl[key] : formScanUrl).trim()
    if (!url) return
    const name = url.split("/").pop()?.split("?")[0] || "scan"
    const type = /\.pdf(\?|$)/i.test(url) ? "application/pdf" : /\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(url) ? "image/*" : "application/octet-stream"
    const check = sanitizeAttachments([{ name, url, type }])
    if (!check.ok) {
      await notifyError(check.message || "Invalid link.")
      return
    }
    if (key) {
      setQueueScans({ ...queueScans, [key]: [...(queueScans[key] || []), ...(check.attachments || [])] })
      setQueueScanUrl({ ...queueScanUrl, [key]: "" })
    } else {
      setFormScans([...formScans, ...(check.attachments || [])])
      setFormScanUrl("")
    }
  }

  const queue = reports.filter((r: any) => r.status === "pending" || r.status === "in_progress")
  const done = reports.filter((r: any) => r.status === "completed" || r.status === "cancelled")

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Lab Results"
        sub={`${queue.length} awaiting results · send to doctor or file directly under the patient`}
        actions={
          <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Upload Result</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 4px" }}>Upload results directly</h2>
          <p className="mc-sub" style={{ marginBottom: 20 }}>1. Pick patient → 2. Name the test → 3. Enter values (saved completed under the patient)</p>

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

          <div className="mc-form-grid" style={{ marginBottom: 16 }}>
            <Field label="Test name *">
              <input className="mc-input" value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} placeholder="e.g. Complete Blood Count" />
            </Field>
            <Field label="Test type">
              <select className="mc-select" value={form.testType} onChange={(e) => setForm({ ...form, testType: e.target.value })}>
                <option value="">Select…</option>
                {TEST_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Urgency">
              <select className="mc-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </Field>
          </div>

          <ResultRows
            list={form.results}
            onChange={(i, f, v) => {
              const next = [...form.results]
              next[i] = { ...next[i], [f]: v }
              setForm({ ...form, results: next })
            }}
            onAdd={() => setForm({ ...form, results: [...form.results, { ...EMPTY_RESULT }] })}
            onRemove={(i) => form.results.length > 1 && setForm({ ...form, results: form.results.filter((_, x) => x !== i) })}
          />

          <ScanUploader
            scans={formScans}
            url={formScanUrl}
            onUrlChange={(v) => setFormScanUrl(v)}
            onFiles={(files) => stageFiles(files, null)}
            onAddUrl={() => stageUrl(null)}
            onRemove={(i) => setFormScans(formScans.filter((_, x) => x !== i))}
          />

          <div className="mc-actions" style={{ marginTop: 20 }}>
            <button onClick={handleUpload} disabled={saving === "new"} className="mc-btn mc-btn-green">
              {saving === "new" ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Uploading…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={16} aria-hidden="true" />Upload Completed Result</span>}
            </button>
          </div>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Result queue ({queue.length})</h2>
          <p>Enter values, then save — optionally straight to the ordering doctor</p>
        </div>
        {queue.length === 0 ? (
          <Empty text="Queue is clear — no pending tests" icon={<TestTube size={40} aria-hidden="true" />} />
        ) : (
          queue.map((report: any) => (
            <div key={report._id} className="mc-card mc-card-pad" style={{ margin: 12 }}>
              <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                <div>
                  <strong>{report.testName}</strong> <span className="mc-sub">· {report.testType || "—"}</span>
                  <div className="mc-sub" style={{ marginTop: 2 }}>
                    {report.patientName} · ordered by Dr. {report.doctorName || "—"}
                    {report.notes ? ` · “${report.notes}”` : ""}
                  </div>
                </div>
                <span className={TEST_STATUS[report.status] ?? "mc-badge mc-badge-gray"}>{report.status}</span>
              </div>
              <AttachmentViewer attachments={report.attachments} compact />
              <div className="mc-actions" style={{ marginTop: 10 }}>
                {report.status === "pending" && (
                  <button onClick={() => startReport(report._id)} className="mc-btn mc-btn-amber" style={{ minHeight: 38 }}>
                    ▶ Start Test
                  </button>
                )}
                <button onClick={() => setExpanded(expanded === report._id ? null : report._id)} className="mc-btn mc-btn-outline" style={{ minHeight: 38 }}>
                  {expanded === report._id ? "Hide values" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><TestTube size={18} aria-hidden="true" />Enter Results</span>}
                </button>
              </div>
              {expanded === report._id && (
                <div style={{ marginTop: 12 }}>
                  <ResultRows
                    list={rowsFor(report._id)}
                    onChange={(i, f, v) => updateRow(report._id, i, f, v)}
                    onAdd={() => addRow(report._id)}
                    onRemove={(i) => removeRow(report._id, i)}
                  />
                  <ScanUploader
                    scans={queueScans[report._id] || []}
                    url={queueScanUrl[report._id] || ""}
                    onUrlChange={(v) => setQueueScanUrl({ ...queueScanUrl, [report._id]: v })}
                    onFiles={(files) => stageFiles(files, report._id)}
                    onAddUrl={() => stageUrl(report._id)}
                    onRemove={(i) => setQueueScans({ ...queueScans, [report._id]: (queueScans[report._id] || []).filter((_, x) => x !== i) })}
                  />
                  <div className="mc-actions" style={{ marginTop: 12 }}>
                    <button onClick={() => completeReport(report, false)} disabled={saving === report._id} className="mc-btn mc-btn-green">
                      {saving === report._id ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Saving…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Save size={18} aria-hidden="true" />Save Under Patient</span>}
                    </button>
                    <button onClick={() => completeReport(report, true)} disabled={saving === report._id} className="mc-btn mc-btn-primary">
                      <Send size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save & Send to Doctor
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </section>

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Completed ({done.length})</h2>
        </div>
        {done.length === 0 ? (
          <Empty text="No completed reports yet" icon={<Microscope size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Test</th>
                  <th>Results</th>
                  <th>Scans</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {done.map((report: any) => (
                  <tr key={report._id}>
                    <td style={{ fontWeight: 600 }}>{report.patientName}</td>
                    <td>{report.testName}</td>
                    <td className="mc-sub">
                      {(report.results || []).map((r: any) => `${r.parameter}: ${r.value}${r.unit ? " " + r.unit : ""}`).join("; ") || "—"}
                    </td>
                    <td><AttachmentViewer attachments={report.attachments} compact /></td>
                    <td>{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : "—"}</td>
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

function ScanUploader({ scans, url, onUrlChange, onFiles, onAddUrl, onRemove }: {
  scans: any[]
  url: string
  onUrlChange: (v: string) => void
  onFiles: (files: FileList | null) => void
  onAddUrl: () => void
  onRemove: (i: number) => void
}) {
  return (
    <section className="mc-card mc-card-pad" style={{ background: "#f0fdf4", borderColor: "#86efac", marginTop: 12 }}>
      <h3 style={{ margin: "0 0 4px", color: "#166534" }}><FileText size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Paper scans as-is ({scans.length})</h3>
      <p className="mc-sub" style={{ marginTop: 0 }}>Upload the lab printout / graphs — shown to the doctor exactly as filed, never rewritten.</p>
      <div className="mc-actions" style={{ marginTop: 8 }}>
        <label className="mc-btn mc-btn-outline" style={{ minHeight: 38, cursor: "pointer" }}>
          <Upload size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Choose files
          <input type="file" accept="image/*,.pdf" multiple onChange={(e) => { onFiles(e.target.files); e.target.value = "" }} style={{ display: "none" }} />
        </label>
        <input className="mc-input" value={url} onChange={(e) => onUrlChange(e.target.value)} placeholder="…or paste an image/PDF link" style={{ flex: 1, minWidth: 200 }} />
        <button onClick={onAddUrl} className="mc-btn mc-btn-outline" style={{ minHeight: 38 }}>+ Add link</button>
      </div>
      {scans.length > 0 && <AttachmentViewer attachments={scans} compact />}
      {scans.map((s: any, i: number) => (
        <div key={i} className="mc-actions" style={{ justifyContent: "space-between", marginTop: 4 }}>
          <span className="mc-sub">{s.name}</span>
          <button onClick={() => onRemove(i)} className="mc-btn mc-btn-red" style={{ minHeight: 30, fontSize: "0.8rem" }}>Remove</button>
        </div>
      ))}
    </section>
  )
}

function ResultRows({ list, onChange, onAdd, onRemove }: {
  list: { parameter: string; value: string; unit: string; referenceRange: string }[]
  onChange: (i: number, f: string, v: string) => void
  onAdd: () => void
  onRemove: (i: number) => void
}) {
  return (
    <section className="mc-card mc-card-pad" style={{ background: "#eff6ff", borderColor: "#93c5fd" }}>
      <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
        <h3 style={{ margin: 0, color: "#1e40af" }}>Result values ({list.filter((r) => r.parameter).length})</h3>
        <button onClick={onAdd} className="mc-btn mc-btn-primary" style={{ minHeight: 38, fontSize: "0.88rem" }}>
          + Add Row
        </button>
      </div>
      {list.map((result, index) => (
        <div key={index} className="mc-card mc-card-pad" style={{ marginBottom: 10 }}>
          <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <strong style={{ color: "#1e40af" }}>Row #{index + 1}</strong>
            {list.length > 1 && (
              <button onClick={() => onRemove(index)} className="mc-btn mc-btn-red" style={{ minHeight: 34, padding: "4px 14px", fontSize: "0.85rem" }}>
                Remove
              </button>
            )}
          </div>
          <div className="mc-form-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <input className="mc-input" placeholder="Parameter (Hemoglobin)" value={result.parameter} onChange={(e) => onChange(index, "parameter", e.target.value)} />
            <input className="mc-input" placeholder="Value (14.5)" value={result.value} onChange={(e) => onChange(index, "value", e.target.value)} />
            <input className="mc-input" placeholder="Unit (g/dL)" value={result.unit} onChange={(e) => onChange(index, "unit", e.target.value)} />
            <input className="mc-input" placeholder="Normal range (12–16)" value={result.referenceRange} onChange={(e) => onChange(index, "referenceRange", e.target.value)} />
          </div>
        </div>
      ))}
    </section>
  )
}
