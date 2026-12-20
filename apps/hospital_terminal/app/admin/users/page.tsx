"use client"

import { useState, useEffect } from "react"
import { PageHead, Empty, Field } from "@/components/common"
import { notify, confirmAction } from "@/lib/alert"
import { Plus, CircleCheck, UserRoundCog } from "lucide-react"

const ROLE_BADGE: Record<string, string> = {
  admin: "mc-badge mc-badge-l2",
  doctor: "mc-badge mc-badge-blue",
  lab_technician: "mc-badge mc-badge-blue",
  receptionist: "mc-badge mc-badge-green",
  patient: "mc-badge mc-badge-gray",
}

const PERMISSIONS: { role: string; color: string; points: string[] }[] = [
  { role: "Admin", color: "#7c3aed", points: ["Full access to all modules", "Manage users & shifts", "View all patient data", "Edit all information"] },
  { role: "Doctor", color: "#2563eb", points: ["Case files (full edit)", "Prescriptions (full edit)", "Test reports (full edit)", "Patient medical info"] },
  { role: "Lab Technician", color: "#2563eb", points: ["Case files (full edit)", "Prescriptions (full edit)", "Test reports (full edit)", "No bed / appointment management"] },
  { role: "Receptionist", color: "#16a34a", points: ["General info only", "Book appointments", "View patients", "Print / view limited"] },
  { role: "Patient", color: "#6b7280", points: ["View own case file only", "View own prescriptions only", "Print own records", "No edits"] },
]

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "doctor", specialization: "", mpin: "", linkedPatientId: "" })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const res = await fetch("/api/users?limit=200")
    const data = await res.json()
    setUsers(data.users || [])
  }

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      await notify("Please fill name, email and password.")
      return
    }
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setShowForm(false)
      setForm({ name: "", email: "", password: "", role: "doctor", specialization: "", mpin: "", linkedPatientId: "" })
      fetchUsers()
    } else {
      const data = await res.json().catch(() => ({}))
      await notify(data.message || "Could not create user.")
    }
  }

  const deleteUser = async (user: any) => {
    const ok = await confirmAction(`Remove ${user.name}'s account? They will lose access immediately.`, {
      confirmLabel: "Yes, remove",
      details: [
        { label: "Who", value: `${user.name} (${user.email || "no email"})` },
        { label: "Role", value: user.role || "—" },
      ],
    })
    if (!ok) return
    await fetch(`/api/users/${user._id}`, { method: "DELETE" })
    fetchUsers()
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Staff Accounts"
        sub={`${users.length} user(s) · who can log in and what they can do`}
        actions={
          <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-primary">
            {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />Add User</span>}
          </button>
        }
      />

      {showForm && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 16px" }}>New staff account</h2>
          <div className="mc-form-grid-2" style={{ marginBottom: 16 }}>
            <Field label="Full name *">
              <input className="mc-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dr. Anita Rao" />
            </Field>
            <Field label="Email * (used for login)">
              <input className="mc-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@hospital.com" />
            </Field>
          </div>
          <div className="mc-form-grid" style={{ marginBottom: 20 }}>
            <Field label="Password *">
              <input className="mc-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 characters" />
            </Field>
            <Field label="Role">
              <select className="mc-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="doctor">Doctor</option>
                <option value="lab_technician">Lab Technician</option>
                <option value="receptionist">Receptionist</option>
                <option value="patient">Patient</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
            <Field label="Specialization (doctors)">
              <input className="mc-input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="e.g. Cardiology" />
            </Field>
          </div>
          {(form.role === "lab_technician" || form.role === "patient") && (
            <div className="mc-form-grid" style={{ marginBottom: 20 }}>
              <Field label="MPIN (optional login PIN)">
                <input className="mc-input" value={form.mpin} onChange={(e) => setForm({ ...form, mpin: e.target.value })} placeholder="e.g. 4821" />
              </Field>
              {form.role === "patient" && (
                <Field label="Linked patient record ID *">
                  <input className="mc-input" value={form.linkedPatientId} onChange={(e) => setForm({ ...form, linkedPatientId: e.target.value })} placeholder="Patient document _id" />
                </Field>
              )}
            </div>
          )}
          <button onClick={handleSubmit} className="mc-btn mc-btn-green">
            <CircleCheck size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Create User
          </button>
        </section>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Everyone with access ({users.length})</h2>
        </div>
        {users.length === 0 ? (
          <Empty text="No users yet" icon={<UserRoundCog size={40} aria-hidden="true" />} />
        ) : (
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Specialization</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td style={{ fontWeight: 600 }}>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={ROLE_BADGE[user.role] ?? "mc-badge mc-badge-gray"} style={{ textTransform: "capitalize" }}>
                        {user.role}
                      </span>
                    </td>
                    <td>{user.specialization || "—"}</td>
                    <td>
                      <button onClick={() => deleteUser(user)} className="mc-btn mc-btn-red" style={{ minHeight: 38, padding: "7px 16px", fontSize: "0.88rem" }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 14px" }}>What each role can do</h2>
        <div className="mc-grid-3">
          {PERMISSIONS.map((p) => (
            <div key={p.role} className="mc-card mc-card-pad">
              <h3 style={{ color: p.color, margin: "0 0 10px" }}>{p.role}</h3>
              <ul style={{ margin: 0, paddingLeft: 20, color: "#475569", lineHeight: 1.8 }}>
                {p.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
