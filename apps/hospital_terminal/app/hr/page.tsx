"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { PageSkeleton } from "@/components/page-skeleton";

const ROLES = ["admin", "hr", "doctor", "lab_technician", "receptionist", "pharmacist", "user"];
const HR_EDITABLE = ["doctor", "lab_technician"];

export default function HrPage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [facilityId, setFacilityId] = useState("");
  const [form, setForm] = useState({ name: "", mpin: "", role: "doctor", specialization: "", phone: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState({ name: "", mpin: "", password: "", specialization: "", phone: "", active: true });
  const [msg, setMsg] = useState("");

  const role = (session?.user as any)?.role as string;
  const isHr = role === "hr";

  const load = async () => {
    const [o, s] = await Promise.all([
      fetch("/api/hr/overview").then((r) => r.json()).catch(() => ({})),
      fetch("/api/hr/staff?limit=200").then((r) => r.json()).catch(() => ({})),
    ]);
    if (o.success) setStats(o.stats);
    if (s.success) {
      setStaff(s.users || []);
      setFacilityId(s.facilityId || "");
    }
  };

  useEffect(() => {
    if (status === "authenticated") void load();
  }, [status]);

  if (status === "loading") return <PageSkeleton />;
  if (status === "unauthenticated") {
    return (
      <div className="mc-page" style={{ maxWidth: 520 }}>
        <section className="mc-card mc-card-pad" style={{ textAlign: "center" }}>
          <h1 className="mc-title">Hospital HR</h1>
          <p className="mc-sub" style={{ marginBottom: 16 }}>HR/admin login required for all terminal features.</p>
          <Link href="/login" className="mc-btn mc-btn-primary">Go to Login</Link>
        </section>
      </div>
    );
  }

  const addStaff = async () => {
    setMsg("");
    if (!form.name || !form.mpin) {
      setMsg("Name + MPIN required.");
      return;
    }
    const res = await fetch("/api/hr/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setMsg(`OK. ${data.user.name} added (${data.user.role}, MPIN ${data.user.mpin}).`);
      setForm({ name: "", mpin: "", role: "doctor", specialization: "", phone: "" });
      void load();
    } else {
      setMsg(`FAILED. ${data.message || "Failed"}`);
    }
  };

  const removeStaff = async (id: string, name: string) => {
    if (!confirm(`Remove ${name}? They lose access immediately.`)) return;
    const res = await fetch(`/api/hr/staff?id=${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!data.success) setMsg(`FAILED. ${data.message || "Could not remove."}`);
    void load();
  };

  const startEdit = (u: any) => {
    setEditing(u._id);
    setEdit({ name: u.name || "", mpin: u.mpin || "", password: "", specialization: u.specialization || "", phone: u.phone || "", active: u.active !== false });
    setMsg("");
  };

  const saveEdit = async (id: string) => {
    setMsg("");
    const res = await fetch("/api/hr/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...edit, password: edit.password || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setMsg(`OK. Login details updated for ${data.user.name}.`);
      setEditing(null);
      void load();
    } else {
      setMsg(`FAILED. ${data.message || "Could not update."}`);
    }
  };

  const canEdit = (u: any) => !isHr || HR_EDITABLE.includes(u.role);

  return (
    <div className="mc-page mc-stack">
      <div className="mc-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="mc-title">Hospital HR — full control</h1>
          <p className="mc-sub">
            Signed in as {(session?.user as any)?.name} ({role}) · managing <span className="mc-code">{facilityId || "…"}</span> only.
            {isHr && " HR may edit login details of OPD doctors and lab technicians."}
          </p>
        </div>
        <div className="mc-actions" style={{ gap: 8 }}>
          <Link href="/hr/facility" className="mc-btn mc-btn-primary">Hospital profile</Link>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="mc-btn mc-btn-cyan">Logout</button>
        </div>
      </div>

      {stats && (
        <div className="mc-grid-2">
          {[
            ["Staff", stats.staff],
            ["Patients", stats.patients],
            ["Beds free", stats.bedsFree],
            ["Beds used", stats.bedsUsed],
            ["Wards", stats.wards],
            ["Active Rx", stats.rxActive],
            ["Visits today queue", stats.appts],
          ].map(([label, value]) => (
            <div key={label as string} className="mc-card mc-card-pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>{label}</strong>
              <span style={{ fontSize: "1.6rem", fontWeight: 800 }}>{value as number}</span>
            </div>
          ))}
        </div>
      )}

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Staff ({staff.length})</h2>
          <p>Add, edit login details, and remove staff — this hospital only, same records the terminal uses</p>
        </div>
        <div style={{ padding: 18, display: "grid", gap: 10 }}>
          <div className="mc-form-grid-2">
            <input className="mc-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name *" />
            <input className="mc-input" value={form.mpin} onChange={(e) => setForm({ ...form, mpin: e.target.value })} placeholder="MPIN *" inputMode="numeric" />
            <select className="mc-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <input className="mc-input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="Specialization" />
            <input className="mc-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" />
            <button onClick={addStaff} className="mc-btn mc-btn-green">+ Add Staff</button>
          </div>
          {msg && <p style={{ fontWeight: 600 }}>{msg}</p>}
          {staff.map((u) => (
            <div key={u._id} style={{ borderBottom: "1px solid #eef2f7", paddingBottom: 8 }}>
              <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                <span>
                  <strong>{u.name}</strong> <span className="mc-code">{u.role}</span>{" "}
                  <span className="mc-sub">MPIN {u.mpin || "—"}{u.active === false ? " · DISABLED" : ""}</span>
                  {!canEdit(u) && <span className="mc-sub"> · HR cannot edit this role</span>}
                </span>
                <span className="mc-actions" style={{ gap: 6 }}>
                  {canEdit(u) && (
                    <button onClick={() => (editing === u._id ? setEditing(null) : startEdit(u))} className="mc-btn mc-btn-outline" style={{ minHeight: 34, fontSize: "0.8rem" }}>
                      {editing === u._id ? "Cancel" : "Edit login"}
                    </button>
                  )}
                  <button onClick={() => removeStaff(u._id, u.name)} className="mc-btn mc-btn-red" style={{ minHeight: 34, fontSize: "0.8rem" }}>Remove</button>
                </span>
              </div>
              {editing === u._id && (
                <div className="mc-card mc-card-pad" style={{ marginTop: 8, background: "#f8fafc" }}>
                  <div className="mc-form-grid-2">
                    <input className="mc-input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Full name" />
                    <input className="mc-input" value={edit.mpin} onChange={(e) => setEdit({ ...edit, mpin: e.target.value })} placeholder="MPIN" inputMode="numeric" />
                    <input className="mc-input" type="password" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} placeholder="New password (blank = keep)" />
                    <input className="mc-input" value={edit.specialization} onChange={(e) => setEdit({ ...edit, specialization: e.target.value })} placeholder="Specialization" />
                    <input className="mc-input" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} placeholder="Phone" />
                    <label className="mc-actions" style={{ gap: 8, alignItems: "center" }}>
                      <input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
                      <span>Account active</span>
                    </label>
                  </div>
                  <div className="mc-actions" style={{ marginTop: 10 }}>
                    <button onClick={() => saveEdit(u._id)} className="mc-btn mc-btn-green">Save login details</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {role !== "hr" && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 8px" }}>Jump to the work apps</h2>
          <div className="mc-actions">
            <a href="/dashboard" className="mc-btn mc-btn-outline">Terminal Dashboard</a>
            <a href={`${(process.env.NEXT_PUBLIC_AI_CHAT_URL || "http://localhost:3003").replace(/\/$/, "")}/chat`} className="mc-btn mc-btn-outline">AI Chat</a>
            <a href="/pharmacy" className="mc-btn mc-btn-outline">Pharmacy</a>
            <a href="/register" className="mc-btn mc-btn-outline">Registration</a>
          </div>
        </section>
      )}
    </div>
  );
}
