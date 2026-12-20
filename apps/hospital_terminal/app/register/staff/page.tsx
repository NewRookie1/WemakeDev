"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRoundPlus, CircleCheck, Send, Hourglass } from "lucide-react";
import { homeForRole } from "@/lib/route-home";

// All non-doctor user types. Doctors use /register/doctor, facilities use
// /register/facility; patients/superadmin are provisioned by staff only
// (patient logins require a linked patient record).
const STAFF_ROLES = [
  { value: "pharmacist", label: "Pharmacist", desc: "Dispenses from /pharmacy" },
  { value: "lab_technician", label: "Lab Technician", desc: "Test lab desk at /lab" },
  { value: "receptionist", label: "Receptionist", desc: "Appointments & general info" },
  { value: "hr", label: "HR", desc: "Hospital HR console at /hr" },
  { value: "admin", label: "Admin (facility staff)", desc: "Full facility access" },
  { value: "user", label: "View-only user", desc: "Read/print records only" },
] as const;

export default function RegisterStaffPage() {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [role, setRole] = useState<string>("pharmacist");
  const [facilityId, setFacilityId] = useState("");
  const [mpin, setMpin] = useState("");
  const [msg, setMsg] = useState("");
  const [errs, setErrs] = useState<{ name?: string; facility?: string; mpin?: string }>({});
  const [done, setDone] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/register/facilities?limit=200")
      .then((r) => r.json())
      .then((d) => setFacilities(d.facilities || []))
      .catch(() => setFacilities([]));
  }, []);

  const facility = facilities.find((x: any) => x.facilityId === facilityId);
  const home = homeForRole(role, facility?.type);
  const loginHint =
    role === "lab_technician"
      ? "Log in with the Private Lab box (4-digit MPIN)."
      : facility?.type === "clinic"
      ? "Log in with the Clinic / OPD box (4-digit MPIN)."
      : "Log in with the Hospital box (6-digit MPIN).";
  const err = (m?: string) => (m ? <p role="alert" style={{ color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "6px 10px", margin: "4px 0 0", fontWeight: 600 }}>{m}</p> : null);

  const submit = async () => {
    setMsg("");
    setDone(null);
    const e: typeof errs = {};
    if (!name.trim()) e.name = "Full name is required.";
    if (!facilityId) e.facility = "Facility is required.";
    if (!mpin.trim()) e.mpin = "MPIN is required.";
    setErrs(e);
    if (!name.trim() || !facilityId || !mpin.trim()) {
      setMsg("Full name, facility + MPIN are required.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/register/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), phone, email, specialization, role, facilityId, mpin }),
    }).catch(() => null);
    setBusy(false);
    if (!res) {
      setMsg("❌ Could not reach the server. Please try again.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setDone(data.user);
      setName("");
      setPhone("");
      setEmail("");
      setSpecialization("");
      setMpin("");
      setErrs({});
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setMsg(`❌ ${data.message || "Failed"}`);
    }
  };

  return (
    <main className="mc-page mc-stack" style={{ maxWidth: 860 }}>
      <h1 className="mc-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <UserRoundPlus size={24} aria-hidden="true" />Register Staff — all user types
      </h1>
      <p className="mc-sub">
        Pharmacist, lab technician, receptionist, HR, admin staff &amp; view-only users.{" "}
        <Link href="/register" style={{ color: "#2563eb", fontWeight: 700 }}>← All registration</Link>
        {" · "}Doctors: <Link href="/register/doctor" style={{ color: "#2563eb", fontWeight: 700 }}>register as doctor</Link>
        {" · "}New facility: <Link href="/register/facility" style={{ color: "#2563eb", fontWeight: 700 }}>register facility</Link>
      </p>

      {msg && <p className={`mc-alert ${msg.includes("❌") ? "mc-alert-red" : "mc-alert-green"}`} style={{ fontWeight: 700 }} role="alert">{msg}</p>}
      {done && (
        <div className="mc-alert mc-alert-green">
          <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CircleCheck size={18} aria-hidden="true" />{done.name} registered as {done.role}!
          </strong>
          <div style={{ marginTop: 6 }}>
            MPIN: <span className="mc-code">{done.mpin}</span> · Facility: <span className="mc-code">{done.facilityId}</span>
          </div>
          <div>
            {loginHint} You will land on <span className="mc-code">{done.home}</span>.{" "}
            <a href="/facility/login">Log in now →</a>
          </div>
        </div>
      )}

      <section className="mc-card mc-card-pad">
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            void submit();
          }}
        >
          <div style={{ display: "grid", gap: 10 }}>
            <input
              className="mc-input"
              value={name}
              onChange={(ev) => { setName(ev.target.value); if (ev.target.value.trim()) setErrs((x) => ({ ...x, name: undefined })); }}
              placeholder="Full name *"
              autoComplete="name"
            />
            {err(errs.name)}

            <select className="mc-select" value={role} onChange={(ev) => setRole(ev.target.value)} aria-label="Staff role">
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label} — {r.desc}</option>
              ))}
            </select>

            <select
              className="mc-select"
              value={facilityId}
              onChange={(ev) => { setFacilityId(ev.target.value); if (ev.target.value) setErrs((x) => ({ ...x, facility: undefined })); }}
              aria-label="Facility"
            >
              <option value="">Select facility *</option>
              {facilities.map((x: any) => (
                <option key={x.facilityId} value={x.facilityId}>{x.name} ({x.type}) — {x.facilityId}</option>
              ))}
            </select>
            {err(errs.facility)}
            {facilities.length === 0 && (
              <p className="mc-sub" style={{ margin: 0 }}>
                No facilities yet? <Link href="/register/facility" style={{ color: "#2563eb", fontWeight: 700 }}>Register one first</Link> — staff join an existing facility.
              </p>
            )}

            <div className="mc-form-grid-2">
              <input className="mc-input" value={phone} onChange={(ev) => setPhone(ev.target.value)} placeholder="Phone" inputMode="tel" autoComplete="tel" />
              <input className="mc-input" type="email" value={email} onChange={(ev) => setEmail(ev.target.value)} placeholder="Email (optional)" autoComplete="email" />
            </div>
            <input className="mc-input" value={specialization} onChange={(ev) => setSpecialization(ev.target.value)} placeholder="Specialization / department (optional)" autoComplete="off" />

            <h3 style={{ margin: "12px 0 0" }}>Login MPIN</h3>
            <p className="mc-sub" style={{ margin: 0 }}>{loginHint} After login you land on <span className="mc-code">{home}</span>.</p>
            <input
              className="mc-input"
              value={mpin}
              onChange={(ev) => { setMpin(ev.target.value); if (ev.target.value.trim()) setErrs((x) => ({ ...x, mpin: undefined })); }}
              placeholder="Choose MPIN *"
              inputMode="numeric"
              autoComplete="new-password"
            />
            {err(errs.mpin)}

            <button type="submit" disabled={busy} className="mc-btn mc-btn-green" style={{ minHeight: 48, fontSize: "1rem", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Send size={18} aria-hidden="true" />
              {busy ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={18} aria-hidden="true" />Registering…</span> : "✓ Register Staff"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
