"use client";

import { useEffect, useState } from "react";
import { Stethoscope, CircleCheck, Send, X, Hourglass } from "lucide-react";

const LANGUAGES = ["English", "Hindi", "Marathi", "Gujarati", "Tamil", "Telugu", "Kannada", "Bengali"];
const OPD_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// 3-step wizard (was 8): 1. Profile & specialization · 2. Practice & contact · 3. Login & review.
// All fields, required rules and the API payload are unchanged.
const STEPS = [
  "Profile & specialization",
  "Practice & contact",
  "Login & review",
];

const DRAFT_KEY = "swasthara-reg-doctor-draft";

function Chip({ checked, onToggle, children }: { checked: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <label
      onClick={(e) => { e.preventDefault(); onToggle(); }}
      style={{
        cursor: "pointer", border: checked ? "2px solid #2563eb" : "1.5px solid #e2e8f0",
        // Explicit dark text: inherited near-white (dark theme) was
        // invisible on the white/light-blue chip.
        color: checked ? "#1e40af" : "#1e293b",
        background: checked ? "#dbeafe" : "#fff", borderRadius: 999,
        padding: "6px 12px", fontSize: "0.85rem", fontWeight: 600,
        display: "inline-flex", alignItems: "center", gap: 6,
      }}
    >
      <input type="checkbox" checked={checked} onChange={onToggle} />
      {children}
    </label>
  );
}

const initial = () => ({
  basic: { fullName: "", photoUrl: "", gender: "male", qualification: "", regNumber: "", experience: "", languages: [] as string[] },
  specialization: { department: "", primary: "", sub: "", conditionsTreated: "", procedures: "" },
  association: { hospitalName: "", department: "", designation: "", opdRoom: "", associated: [] as string[] },
  availability: { available: true, opdDays: ["Mon", "Tue", "Wed", "Thu", "Fri"] as string[], opdTimings: "", emergencyDuty: false, onCall: false, nextAvailable: "", consultStatus: "Available" },
  contact: { hospitalContact: "", email: "", phone: "", appointmentLink: "" },
  professional: { qualifications: "", university: "", certifications: [] as string[], fellowships: [] as string[], memberships: [] as string[], publications: "" },
});

export default function RegisterDoctorPage() {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [f, setF] = useState(initial);
  const [facilityId, setFacilityId] = useState("");
  const [mpin, setMpin] = useState("");
  const [customLang, setCustomLang] = useState("");
  const [customAssoc, setCustomAssoc] = useState("");
  const [customCert, setCustomCert] = useState("");
  const [customFellow, setCustomFellow] = useState("");
  const [customMember, setCustomMember] = useState("");
  const [msg, setMsg] = useState("");
  const [errs, setErrs] = useState<{ name?: string; facility?: string; mpin?: string }>({});
  const [done, setDone] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);

  // Restore autosaved draft (same shapes as live state).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.f) setF({ ...initial(), ...d.f });
        if (typeof d.facilityId === "string") setFacilityId(d.facilityId);
        if (typeof d.mpin === "string") setMpin(d.mpin);
        if (typeof d.step === "number" && d.step >= 0 && d.step < STEPS.length) setStep(d.step);
      }
    } catch {
      // corrupt draft — start fresh
    }
  }, []);

  // Autosave draft on every change (cleared on success).
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ f, facilityId, mpin, step }));
    } catch {
      // storage unavailable — form still works
    }
  }, [f, facilityId, mpin, step]);

  useEffect(() => {
    fetch("/api/register/facilities?limit=200")
      .then((r) => r.json())
      .then((d) => {
        const list = d.facilities || [];
        setFacilities(list);
        // Default hospital only when neither a draft nor a choice exists.
        let hasDraft = false;
        try { hasDraft = !!sessionStorage.getItem(DRAFT_KEY); } catch { /* ignore */ }
        const facHosp = list.find((x: any) => x.facilityId === "FAC-HOSP-001");
        if (facHosp && !hasDraft) {
          setFacilityId((cur) => {
            if (cur) return cur;
            setF((p: any) => ({ ...p, association: { ...p.association, hospitalName: facHosp.name } }));
            return "FAC-HOSP-001";
          });
        }
      })
      .catch(() => setFacilities([]));
  }, []);

  const setS = (sec: string, key: string, val: any) =>
    setF((p: any) => ({ ...p, [sec]: { ...p[sec], [key]: val } }));
  const toggleIn = (sec: string, key: string, val: string) =>
    setF((p: any) => ({
      ...p,
      [sec]: {
        ...p[sec],
        [key]: (p[sec][key] as string[]).includes(val)
          ? (p[sec][key] as string[]).filter((x) => x !== val)
          : [...(p[sec][key] as string[]), val],
      },
    }));
  const addCustom = (sec: string, key: string, val: string, clear: () => void) => {
    const v = val.trim();
    if (!v) return;
    setF((p: any) => ({
      ...p,
      [sec]: { ...p[sec], [key]: [...(p[sec][key] as string[]), v] },
    }));
    clear();
  };
  const removeFrom = (sec: string, key: string, val: string) =>
    setF((p: any) => ({
      ...p,
      [sec]: { ...p[sec], [key]: (p[sec][key] as string[]).filter((x) => x !== val) },
    }));

  const pickFacility = (id: string) => {
    setFacilityId(id);
    const fac = facilities.find((x: any) => x.facilityId === id);
    setF((p: any) => ({ ...p, association: { ...p.association, hospitalName: fac ? fac.name : "" } }));
    if (id) setErrs((e) => ({ ...e, facility: undefined }));
  };

  const canNext = () => {
    // Same required rules as before: name (step 1) + facility (step 2) + MPIN (step 3/submit).
    if (step === 0 && !f.basic.fullName.trim()) {
      setErrs((e) => ({ ...e, name: "Full name is required to continue." }));
      setMsg("Full name is required to continue.");
      return false;
    }
    if (step === 1 && !facilityId) {
      setErrs((e) => ({ ...e, facility: "Pick a facility to continue." }));
      setMsg("Pick a facility to continue.");
      return false;
    }
    setMsg("");
    return true;
  };

  const next = () => {
    if (!canNext()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0 });
  };
  const back = () => {
    setMsg("");
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0 });
  };

  const submit = async () => {
    setMsg("");
    setDone(null);
    // Same required fields + same API payload as before.
    const e: typeof errs = {};
    if (!f.basic.fullName) e.name = "Full name is required.";
    if (!facilityId) e.facility = "Facility is required.";
    if (!mpin) e.mpin = "MPIN is required.";
    setErrs(e);
    if (!f.basic.fullName || !mpin || !facilityId) {
      setMsg("Full name, facility + MPIN are required.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/register/doctor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.basic.fullName,
        phone: f.contact.phone,
        specialization: f.specialization.primary,
        facilityId,
        mpin,
        doctor: f,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (data.success) {
      setDone(data);
      setF(initial());
      setFacilityId("");
      setMpin("");
      setErrs({});
      setStep(0);
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setMsg(`❌ ${data.message || "Failed"}`);
    }
  };

  const tagRow = (items: string[], onRemove: (v: string) => void) => (
    <div className="mc-actions">
      {items.map((x) => (
        <span key={x} className="mc-badge mc-badge-green" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }} onClick={() => onRemove(x)} title="Click to remove">
          {x} <X size={14} aria-hidden="true" /> ✕
        </span>
      ))}
    </div>
  );

  const err = (m?: string) => m ? <p role="alert" style={{ color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "6px 10px", margin: "4px 0 0", fontWeight: 600 }}>{m}</p> : null;

  return (
    <main className="mc-page mc-stack" style={{ maxWidth: 860 }}>
      <h1 className="mc-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Stethoscope size={24} aria-hidden="true" />Register Doctor — full details
      </h1>
      <p className="mc-sub">Step {Math.min(step + 1, STEPS.length)} of {STEPS.length} · only name + facility + MPIN are mandatory · draft autosaves in this browser.</p>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="tablist" aria-label="Registration steps">
        {STEPS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={i === step}
            onClick={() => { setMsg(""); setStep(i); }}
            className="mc-badge"
            style={{
              cursor: "pointer", border: "none", whiteSpace: "nowrap",
              background: i === step ? "#2563eb" : i < step ? "#dbeafe" : "#f1f5f9",
              color: i === step ? "#fff" : i < step ? "#1d4ed8" : "#64748b",
            }}
            title={t}
          >
            {i + 1}. {t}
          </button>
        ))}
      </div>
      <div style={{ height: 8, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }} role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        <div style={{ height: "100%", width: `${((step + 1) / STEPS.length) * 100}%`, background: "#2563eb", transition: "none" }} />
      </div>

      {msg && <p className={`mc-alert ${msg.includes("❌") ? "mc-alert-red" : "mc-alert-green"}`} style={{ fontWeight: 700 }} role="alert">{msg}</p>}
      {done && (
        <div className="mc-alert mc-alert-green">
          <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CircleCheck size={18} aria-hidden="true" />Dr. {done.doctor.name} registered!
          </strong>
          <div style={{ marginTop: 6 }}>MPIN: <span className="mc-code">{done.doctor.mpin}</span> · Facility: <span className="mc-code">{done.doctor.facilityId}</span></div>
          <div>Log in on the <a href="/login">terminal</a> or <a href="/hr">HR console</a>.</div>
        </div>
      )}

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 14px" }}>{step + 1}. {STEPS[step]}</h2>

        <form onSubmit={(e) => { e.preventDefault(); if (step < STEPS.length - 1) next(); else void submit(); }}>
        {step === 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Basic</h3>
            <input className="mc-input" value={f.basic.fullName} onChange={(e) => { setS("basic", "fullName", e.target.value); if (e.target.value.trim()) setErrs((x) => ({ ...x, name: undefined })); }} placeholder="Full name *" autoComplete="name" aria-describedby={errs.name ? "doc-name-err" : undefined} />
            {errs.name && <span id="doc-name-err">{err(errs.name)}</span>}
            <div className="mc-form-grid-2">
              <select className="mc-select" value={f.basic.gender} onChange={(e) => setS("basic", "gender", e.target.value)} aria-label="Gender">
                {["male", "female", "other"].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <input className="mc-input" value={f.basic.qualification} onChange={(e) => setS("basic", "qualification", e.target.value)} placeholder="Qualification (MBBS, MD, MS…)" autoComplete="off" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.basic.regNumber} onChange={(e) => setS("basic", "regNumber", e.target.value)} placeholder="Medical registration number" autoComplete="off" />
              <input className="mc-input" value={f.basic.experience} onChange={(e) => setS("basic", "experience", e.target.value)} placeholder="Years of experience" inputMode="numeric" autoComplete="off" />
            </div>
            <input className="mc-input" value={f.basic.photoUrl} onChange={(e) => setS("basic", "photoUrl", e.target.value)} placeholder="Profile photo URL" inputMode="url" autoComplete="off" />
            <div className="mc-actions">
              {LANGUAGES.map((l) => (
                <Chip key={l} checked={f.basic.languages.includes(l)} onToggle={() => toggleIn("basic", "languages", l)}>{l}</Chip>
              ))}
            </div>
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customLang} onChange={(e) => setCustomLang(e.target.value)} placeholder="Other language…" autoComplete="off" />
              <button type="button" className="mc-btn mc-btn-outline" onClick={() => addCustom("basic", "languages", customLang, () => setCustomLang(""))}>+ Add</button>
            </div>
            {tagRow(f.basic.languages, (v) => removeFrom("basic", "languages", v))}

            <h3 style={{ margin: "12px 0 0" }}>Specialization</h3>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.specialization.department} onChange={(e) => setS("specialization", "department", e.target.value)} placeholder="Department" autoComplete="off" />
              <input className="mc-input" value={f.specialization.primary} onChange={(e) => setS("specialization", "primary", e.target.value)} placeholder="Primary specialization" autoComplete="off" />
            </div>
            <input className="mc-input" value={f.specialization.sub} onChange={(e) => setS("specialization", "sub", e.target.value)} placeholder="Sub-specialization" autoComplete="off" />
            <input className="mc-input" value={f.specialization.conditionsTreated} onChange={(e) => setS("specialization", "conditionsTreated", e.target.value)} placeholder="Conditions treated" autoComplete="off" />
            <input className="mc-input" value={f.specialization.procedures} onChange={(e) => setS("specialization", "procedures", e.target.value)} placeholder="Procedures / surgeries performed" autoComplete="off" />

            <h3 style={{ margin: "12px 0 0" }}>Professional</h3>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.professional.qualifications} onChange={(e) => setS("professional", "qualifications", e.target.value)} placeholder="Medical qualifications" autoComplete="off" />
              <input className="mc-input" value={f.professional.university} onChange={(e) => setS("professional", "university", e.target.value)} placeholder="University / institution" autoComplete="organization" />
            </div>
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customCert} onChange={(e) => setCustomCert(e.target.value)} placeholder="Certification…" autoComplete="off" />
              <button type="button" className="mc-btn mc-btn-outline" onClick={() => addCustom("professional", "certifications", customCert, () => setCustomCert(""))}>+ Add</button>
            </div>
            {tagRow(f.professional.certifications, (v) => removeFrom("professional", "certifications", v))}
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customFellow} onChange={(e) => setCustomFellow(e.target.value)} placeholder="Fellowship…" autoComplete="off" />
              <button type="button" className="mc-btn mc-btn-outline" onClick={() => addCustom("professional", "fellowships", customFellow, () => setCustomFellow(""))}>+ Add</button>
            </div>
            {tagRow(f.professional.fellowships, (v) => removeFrom("professional", "fellowships", v))}
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customMember} onChange={(e) => setCustomMember(e.target.value)} placeholder="Membership…" autoComplete="off" />
              <button type="button" className="mc-btn mc-btn-outline" onClick={() => addCustom("professional", "memberships", customMember, () => setCustomMember(""))}>+ Add</button>
            </div>
            {tagRow(f.professional.memberships, (v) => removeFrom("professional", "memberships", v))}
            <input className="mc-input" value={f.professional.publications} onChange={(e) => setS("professional", "publications", e.target.value)} placeholder="Publications / research" autoComplete="off" />
          </div>
        )}

        {step === 1 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Hospital</h3>
            <select className="mc-select" value={facilityId} onChange={(e) => pickFacility(e.target.value)} aria-label="Facility">
              <option value="">Select facility *</option>
              {facilities.map((x: any) => (
                <option key={x.facilityId} value={x.facilityId}>{x.name} ({x.type}) — {x.facilityId}</option>
              ))}
            </select>
            {err(errs.facility)}
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.association.designation} onChange={(e) => setS("association", "designation", e.target.value)} placeholder="Designation" autoComplete="organization-title" />
              <input className="mc-input" value={f.association.opdRoom} onChange={(e) => setS("association", "opdRoom", e.target.value)} placeholder="OPD location / room" autoComplete="off" />
            </div>
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customAssoc} onChange={(e) => setCustomAssoc(e.target.value)} placeholder="Associated hospital / clinic…" autoComplete="off" />
              <button type="button" className="mc-btn mc-btn-outline" onClick={() => addCustom("association", "associated", customAssoc, () => setCustomAssoc(""))}>+ Add</button>
            </div>
            {tagRow(f.association.associated, (v) => removeFrom("association", "associated", v))}

            <h3 style={{ margin: "12px 0 0" }}>Availability</h3>
            <div className="mc-actions">
              <Chip checked={f.availability.available} onToggle={() => setS("availability", "available", !f.availability.available)}>Available</Chip>
              <Chip checked={f.availability.emergencyDuty} onToggle={() => setS("availability", "emergencyDuty", !f.availability.emergencyDuty)}>Emergency duty</Chip>
              <Chip checked={f.availability.onCall} onToggle={() => setS("availability", "onCall", !f.availability.onCall)}>On-call</Chip>
            </div>
            <div className="mc-actions">
              {OPD_DAYS.map((d) => (
                <Chip key={d} checked={f.availability.opdDays.includes(d)} onToggle={() => toggleIn("availability", "opdDays", d)}>{d}</Chip>
              ))}
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.availability.opdTimings} onChange={(e) => setS("availability", "opdTimings", e.target.value)} placeholder="OPD timings" autoComplete="off" />
              <select className="mc-select" value={f.availability.consultStatus} onChange={(e) => setS("availability", "consultStatus", e.target.value)} aria-label="Consult status">
                {["Available", "Busy", "On leave"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <input className="mc-input" value={f.availability.nextAvailable} onChange={(e) => setS("availability", "nextAvailable", e.target.value)} placeholder="Next available appointment" autoComplete="off" />

            <h3 style={{ margin: "12px 0 0" }}>Contact</h3>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.contact.hospitalContact} onChange={(e) => setS("contact", "hospitalContact", e.target.value)} placeholder="Hospital contact" inputMode="tel" autoComplete="tel" />
              <input className="mc-input" value={f.contact.phone} onChange={(e) => setS("contact", "phone", e.target.value)} placeholder="Professional phone" inputMode="tel" autoComplete="tel" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" type="email" value={f.contact.email} onChange={(e) => setS("contact", "email", e.target.value)} placeholder="Professional email" autoComplete="email" />
              <input className="mc-input" value={f.contact.appointmentLink} onChange={(e) => setS("contact", "appointmentLink", e.target.value)} placeholder="Appointment link" inputMode="url" autoComplete="off" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Login MPIN</h3>
            <p className="mc-sub" style={{ margin: 0 }}>This MPIN logs the doctor into the terminal + HR console.</p>
            <input className="mc-input" value={mpin} onChange={(e) => { setMpin(e.target.value); if (e.target.value.trim()) setErrs((x) => ({ ...x, mpin: undefined })); }} placeholder="Choose MPIN *" inputMode="numeric" autoComplete="new-password" />
            {err(errs.mpin)}

            <h3 style={{ margin: "12px 0 0" }}>Review</h3>
            <p className="mc-sub" style={{ margin: 0 }}>Check everything, then submit.</p>
            {[
              ["Doctor", f.basic.fullName || "—"],
              ["Qualification", f.basic.qualification || "—"],
              ["Specialization", f.specialization.primary || "—"],
              ["Facility", f.association.hospitalName || facilityId || "—"],
              ["OPD", `${f.availability.opdDays.join(", ") || "—"} · ${f.availability.opdTimings || "—"}`],
              ["Status", `${f.availability.available ? "Available" : "Unavailable"} · ${f.availability.consultStatus}`],
              ["Contact", [f.contact.phone, f.contact.email].filter(Boolean).join(" · ") || "—"],
              ["Languages", f.basic.languages.join(", ") || "—"],
            ].map(([k, v]) => (
              <div key={k} className="mc-actions" style={{ justifyContent: "space-between", borderBottom: "1px solid #eef2f7", paddingBottom: 6 }}>
                <span className="mc-kv-label">{k}</span>
                <strong style={{ textAlign: "right", maxWidth: "70%" }}>{v}</strong>
              </div>
            ))}
            <button type="submit" disabled={busy} className="mc-btn mc-btn-green" style={{ minHeight: 48, fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Send size={18} aria-hidden="true" />{busy ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={18} aria-hidden="true" />Registering…</span> : "✓ Register Doctor"}
            </button>
          </div>
        )}

        <div className="mc-actions" style={{ justifyContent: "space-between", marginTop: 18 }}>
          <button type="button" onClick={back} disabled={step === 0} className="mc-btn mc-btn-outline">
            ← Back
          </button>
          {step < STEPS.length - 1 ? (
            <button type="submit" className="mc-btn mc-btn-primary">
              Next →
            </button>
          ) : (
            <span className="mc-sub">Last step — submit above.</span>
          )}
        </div>
        </form>
      </section>
    </main>
  );
}
