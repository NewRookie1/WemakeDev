"use client"

import { useState, useEffect, useRef, Fragment } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { notify } from "@/lib/alert"
import { AttachmentViewer, RangeBar } from "@/components/report-view"
import { Search, Plus, Save, ClipboardList, Check } from "lucide-react"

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

const TEST_PRIORITY: Record<string, string> = {
  urgent: "mc-badge mc-badge-red",
  high: "mc-badge mc-badge-amber",
  normal: "mc-badge mc-badge-blue",
}

export default function TestReportsPage() {
  const [reports, setReports] = useState<any[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const [form, setForm] = useState({
    testName: "",
    testType: "",
    category: "",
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

  const addResult = () => {
    setForm({ ...form, results: [...form.results, { ...EMPTY_RESULT }] })
  }

  const updateResult = (index: number, field: string, value: string) => {
    const newResults = [...form.results]
    newResults[index] = { ...newResults[index], [field]: value }
    setForm({ ...form, results: newResults })
  }

  const removeResult = (index: number) => {
    if (form.results.length > 1) {
      setForm({ ...form, results: form.results.filter((_, i) => i !== index) })
    }
  }

  const handleSubmit = async () => {
    if (!selectedPatient || !form.testName) {
      await notify("Pick a patient and name the test first.")
      return
    }
    const validResults = form.results.filter((r) => r.parameter.trim() !== "")
    await fetch("/api/test-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        testName: form.testName,
        testType: form.testType,
        category: form.category,
        priority: form.priority,
        notes: form.notes,
        results: validResults,
        status: "pending",
      }),
    })
    setShowForm(false)
    setForm({ testName: "", testType: "", category: "", priority: "normal", notes: "", results: [{ ...EMPTY_RESULT }] })
    setSelectedPatient(null)
    setSearchQuery("")
    fetchReports()
  }

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/test-reports/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, reportDate: status === "completed" ? new Date().toISOString() : undefined }),
    })
    fetchReports()
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Test Reports"
        sub={`${reports.length} report(s) · order tests and track results`}
        actions={
          <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />New Test</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 4px" }}>Order a test</h2>
          <p className="mc-sub" style={{ marginBottom: 20 }}>1. Pick patient → 2. Describe test → 3. Add result values (optional now)</p>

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

          <div style={{ marginBottom: 16 }}>
            <Field label="Notes for the lab">
              <textarea className="mc-textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any instructions…" />
            </Field>
          </div>

          <section className="mc-card mc-card-pad" style={{ background: "#eff6ff", borderColor: "#93c5fd" }}>
            <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ margin: 0, color: "#1e40af" }}>Result values ({form.results.filter((r) => r.parameter).length})</h3>
              <button onClick={addResult} className="mc-btn mc-btn-primary" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                + Add Row
              </button>
            </div>
            {form.results.map((result, index) => (
              <div key={index} className="mc-card mc-card-pad" style={{ marginBottom: 10 }}>
                <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                  <strong style={{ color: "#1e40af" }}>Row #{index + 1}</strong>
                  {form.results.length > 1 && (
                    <button onClick={() => removeResult(index)} className="mc-btn mc-btn-red" style={{ minHeight: 34, padding: "4px 14px", fontSize: "0.85rem" }}>
                      Remove
                    </button>
                  )}
                </div>
                <div className="mc-form-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
                  <input className="mc-input" placeholder="Parameter (Hemoglobin)" value={result.parameter} onChange={(e) => updateResult(index, "parameter", e.target.value)} />
                  <input className="mc-input" placeholder="Value (14.5)" value={result.value} onChange={(e) => updateResult(index, "value", e.target.value)} />
                  <input className="mc-input" placeholder="Unit (g/dL)" value={result.unit} onChange={(e) => updateResult(index, "unit", e.target.value)} />
                  <input className="mc-input" placeholder="Normal range (12–16)" value={result.referenceRange} onChange={(e) => updateResult(index, "referenceRange", e.target.value)} />
                </div>
              </div>
            ))}
          </section>

          <div className="mc-actions" style={{ marginTop: 20 }}>
            <button onClick={handleSubmit} className="mc-btn mc-btn-green">
              <Save size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save Test Report
            </button>
          </div>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>All reports ({reports.length})</h2>
          <p>Track each test from pending → completed</p>
        </div>
        {reports.length === 0 ? (
          <Empty text="No test reports yet" icon={<ClipboardList size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Test</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Next step</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <Fragment key={report._id}>
                    <tr key={report._id}>
                      <td style={{ fontWeight: 600 }}>{report.patientName || report.patientId?.name}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{report.testName}</div>
                        <div className="mc-sub" style={{ fontSize: "0.85rem" }}>{report.testType || "—"}</div>
                        {(report.attachments || []).length > 0 && (
                          <span className="mc-badge mc-badge-blue" style={{ marginTop: 4 }}>{report.attachments.length} scan(s)</span>
                        )}
                      </td>
                      <td>
                        <span className={TEST_PRIORITY[report.priority] ?? "mc-badge mc-badge-gray"}>{report.priority || "normal"}</span>
                      </td>
                      <td>
                        <span className={TEST_STATUS[report.status] ?? "mc-badge mc-badge-gray"}>{report.status}</span>
                      </td>
                      <td>{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "—"}</td>
                      <td>
                        <div className="mc-actions">
                          <button onClick={() => setExpanded(expanded === report._id ? null : report._id)} className="mc-btn mc-btn-outline" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                            {expanded === report._id ? "Hide" : "View"}
                          </button>
                          {report.status === "pending" && (
                            <button onClick={() => handleStatusChange(report._id, "in_progress")} className="mc-btn mc-btn-amber" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                              ▶ Start
                            </button>
                          )}
                          {report.status === "in_progress" && (
                            <button onClick={() => handleStatusChange(report._id, "completed")} className="mc-btn mc-btn-green" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                              <Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expanded === report._id && (
                      <tr key={`${report._id}-detail`}>
                        <td colSpan={6} style={{ background: "#f8fafc" }}>
                          <div style={{ display: "grid", gap: 10 }}>
                            {(report.results || []).length > 0 ? (
                              (report.results || []).map((r: any, i: number) => (
                                <div key={i} className="mc-actions" style={{ justifyContent: "space-between", borderBottom: "1px solid #eef2f7", paddingBottom: 6 }}>
                                  <strong>{r.parameter}</strong>
                                  <RangeBar value={r.value} unit={r.unit} referenceRange={r.referenceRange} flag={r.status} />
                                </div>
                              ))
                            ) : (
                              <p className="mc-sub">{report.notes || "Result awaited."}</p>
                            )}
                            <AttachmentViewer attachments={report.attachments} />
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
