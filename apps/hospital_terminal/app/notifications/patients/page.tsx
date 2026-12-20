"use client"

import { useState, useEffect } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { notify, notifySuccess, notifyError, confirmAction } from "@/lib/alert"
import { RefreshCw, History, Plus, Send, Hourglass, Mailbox, Lightbulb } from "lucide-react"

const NOTIFICATION_TYPES = [
  { value: "appointment", label: "Appointment Reminder", icon: "" },
  { value: "bed_allocation", label: "Bed Assigned", icon: "" },
  { value: "prescription", label: "Prescription Ready", icon: "" },
  { value: "test_report", label: "Test Report Ready", icon: "" },
  { value: "discharge", label: "Discharge Notice", icon: "" },
  { value: "general", label: "General Notice", icon: "" },
]

const QUICK_TEMPLATES = [
  { type: "appointment", message: "Reminder: Your appointment is scheduled for tomorrow at {time}. Please arrive 15 minutes early." },
  { type: "appointment", message: "Your appointment has been confirmed for {date} at {time}. See you soon!" },
  { type: "bed_allocation", message: "Your bed has been assigned in {ward}. Please proceed to reception for check-in." },
  { type: "prescription", message: "Your prescription is ready for pickup at the pharmacy." },
  { type: "test_report", message: "Your test results are ready. Please collect them from the lab or ask your doctor." },
  { type: "discharge", message: "You have been discharged. Please collect your belongings and follow-up papers at reception." },
  { type: "general", message: "Please remember to take your medication as prescribed." },
]

const EMPTY_FORM = { patientId: "", patientName: "", patientPhone: "", type: "appointment", message: "", priority: "normal" }

export default function PatientNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showHistory, setShowHistory] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    const [notificationsRes, patientsRes] = await Promise.all([
      fetch("/api/notifications?all=true&limit=200"),
      fetch("/api/patients?limit=200"),
    ])
    setNotifications((await notificationsRes.json()).notifications || [])
    setPatients((await patientsRes.json()).patients || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only fetch
  }, [])

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find((p: any) => p._id === patientId)
    if (patient) {
      setForm({ ...form, patientId, patientName: patient.name, patientPhone: patient.phone || "" })
    }
  }

  const sendNotification = async () => {
    if (!form.patientId || !form.message) {
      await notify("Pick a patient and write the message first.")
      return
    }
    setSending(true)
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: form.patientId,
          recipientName: form.patientName,
          type: form.type,
          message: form.message,
          priority: form.priority,
          patientPhone: form.patientPhone,
        }),
      })
      const data = await res.json()
      if (data.success) {
        await notifySuccess(`Message sent to ${form.patientName}!`)
        setForm({ ...EMPTY_FORM })
        fetchData()
      } else {
        await notifyError(data.message || "Message not sent. Try again.")
      }
    } catch {
      await notifyError("Could not reach the server.")
    }
    setSending(false)
  }

  const typeInfo = (type: string) => NOTIFICATION_TYPES.find((t) => t.value === type) ?? NOTIFICATION_TYPES[5]

  const markAsRead = async (id: string) => {
    await fetch(`/api/notifications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    })
    fetchData()
  }

  const deleteNotification = async (n: any) => {
    const ok = await confirmAction(`Delete this message to ${n.recipientName || "the patient"}?`, {
      confirmLabel: "Yes, delete",
      details: [
        { label: "To", value: n.recipientName || "—" },
        { label: "Says", value: (n.message || "").slice(0, 80) + ((n.message || "").length > 80 ? "…" : "") },
        { label: "Sent", value: n.createdAt ? new Date(n.createdAt).toLocaleString() : "—" },
      ],
    })
    if (!ok) return
    await fetch(`/api/notifications/${n._id}`, { method: "DELETE" })
    fetchData()
  }

  if (loading) {
    return <PageSkeleton stats={false} rows={4} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Message Patients"
        sub="Send SMS-style alerts: reminders, bed assignments, reports"
        actions={
          <>
            <button onClick={() => setShowHistory(!showHistory)} className={`mc-btn ${showHistory ? "mc-btn-primary" : "mc-btn-gray"}`}>
              {showHistory ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={16} aria-hidden="true" />New Message</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><History size={16} aria-hidden="true" />History</span>}
            </button>
            <button onClick={fetchData} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
          </>
        }
      />

      {showHistory ? (
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Sent messages ({notifications.length})</h2>
          </div>
          <div style={{ maxHeight: 520, overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <Empty text="Nothing sent yet" icon={<Mailbox size={40} aria-hidden="true" />} />
            ) : (
              notifications.map((n: any) => {
                const t = typeInfo(n.type)
                return (
                  <div key={n._id} className="mc-actions" style={{ alignItems: "flex-start", padding: "14px 18px", borderBottom: "1px solid #eef2f7", background: n.read ? "#fff" : "#f0f9ff" }}>
                    {t.icon ? <span style={{ fontSize: "1.5rem" }}>{t.icon}</span> : null}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="mc-actions">
                        <strong>{n.recipientName}</strong>
                        <span className="mc-badge mc-badge-gray">{t.label}</span>
                        {n.priority === "high" && <span className="mc-badge mc-badge-red">HIGH</span>}
                        {n.priority === "urgent" && <span className="mc-badge mc-badge-red">URGENT</span>}
                      </div>
                      <p style={{ margin: "6px 0 0", color: "#334155", lineHeight: 1.6 }}>{n.message}</p>
                      <p className="mc-sub" style={{ fontSize: "0.82rem", marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="mc-actions">
                      {!n.read && (
                        <button onClick={() => markAsRead(n._id)} className="mc-btn mc-btn-green" style={{ minHeight: 34, padding: "4px 14px", fontSize: "0.85rem" }}>
                          Read
                        </button>
                      )}
                      <button onClick={() => deleteNotification(n)} className="mc-btn mc-btn-red" style={{ minHeight: 34, padding: "4px 14px", fontSize: "0.85rem" }}>
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>
      ) : (
        <div className="mc-grid-2">
          <section className="mc-card mc-card-pad">
            <h2 style={{ margin: "0 0 16px" }}>Write a message</h2>
            <div className="mc-stack">
              <Field label="To which patient? *">
                <select className="mc-select" value={form.patientId} onChange={(e) => handlePatientSelect(e.target.value)}>
                  <option value="">— Select patient —</option>
                  {patients.map((p: any) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.patientId})
                    </option>
                  ))}
                </select>
              </Field>

              {form.patientName && (
                <div className="mc-alert mc-alert-blue" style={{ margin: 0 }}>
                  <strong>To:</strong> {form.patientName}
                  {form.patientPhone ? ` · ${form.patientPhone}` : ""}
                </div>
              )}

              <div className="mc-form-grid-2">
                <Field label="Message type">
                  <select className="mc-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {NOTIFICATION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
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

              <Field label="Message *">
                <textarea className="mc-textarea" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Type the message, or tap a template on the right…" />
              </Field>

              <button onClick={sendNotification} disabled={sending || !form.patientId || !form.message} className="mc-btn mc-btn-primary mc-btn-block">
                {sending ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Sending…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Send size={18} aria-hidden="true" />Send Message</span>}
              </button>
            </div>
          </section>

          <div className="mc-stack">
            <section className="mc-card mc-card-pad">
              <h2 style={{ margin: "0 0 4px" }}>Quick templates</h2>
              <p className="mc-sub" style={{ marginBottom: 14 }}>Tap one to fill the message box.</p>
              <div className="mc-stack" style={{ gap: 10 }}>
                {QUICK_TEMPLATES.map((template, i) => (
                  <button
                    key={i}
                    onClick={() => setForm({ ...form, type: template.type, message: template.message })}
                    className="mc-card mc-card-pad mc-clickable"
                    style={{ textAlign: "left", width: "100%", cursor: "pointer" }}
                  >
                    <strong>
                      {typeInfo(template.type).label}
                    </strong>
                    <p className="mc-sub" style={{ marginTop: 4 }}>{template.message.slice(0, 70)}…</p>
                  </button>
                ))}
              </div>
            </section>

            <section className="mc-card mc-card-pad" style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
              <h3 style={{ margin: "0 0 10px", color: "#92400e" }}><Lightbulb size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Tips</h3>
              <ul style={{ color: "#92400e", margin: 0, paddingLeft: 20, lineHeight: 1.9 }}>
                <li>Double-check the patient before sending</li>
                <li>Use High/Urgent only when it truly matters</li>
                <li>Every message is saved in History</li>
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
