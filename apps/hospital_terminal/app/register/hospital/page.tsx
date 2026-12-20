"use client";

import { useEffect, useState } from "react";
import { Hospital, CircleCheck, Send, MapPin, Hourglass } from "lucide-react";

const DEPARTMENTS = [
  "Emergency", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Gynecology",
  "General Medicine", "General Surgery", "ICU", "Radiology", "Oncology", "Nephrology",
  "Dermatology", "ENT", "Ophthalmology",
];

const FACILITY_ITEMS = [
  "CT scan", "MRI", "X-ray", "Ultrasound", "Laboratory", "Pharmacy", "Blood bank",
  "Operation theatres", "ICU", "NICU/PICU", "Dialysis", "Cath lab", "Oxygen plant",
  "Physiotherapy", "Mortuary",
];

const SERVICE_ITEMS = [
  "Emergency care", "OPD", "Inpatient admission", "Surgery", "Diagnostics",
  "Ambulance", "Telemedicine", "Pharmacy", "Home healthcare", "Blood services",
];

const AMBULANCE_TYPES = ["BLS", "ALS", "ICU", "Neonatal"];

// 3-step wizard (was 11): 1. Hospital & location · 2. Capacity & services · 3. Admin login & review.
// All fields, required rules and the API payload are unchanged.
const STEPS = [
  "Hospital & location",
  "Capacity & services",
  "Admin login & review",
];

const DRAFT_KEY = "swasthara-reg-hospital-draft";

const EMPTY_DOCTOR = {
  name: "", specialization: "", qualification: "", department: "",
  experience: "", availability: "Full-time", opdTimings: "", emergencyDuty: false,
};

function Chip({ checked, onToggle, children }: { checked: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <label
      onClick={(e) => { e.preventDefault(); onToggle(); }}
      style={{
        cursor: "pointer", border: checked ? "2px solid #16a34a" : "1.5px solid #e2e8f0",
        // Explicit dark text: the page inherits near-white text in dark
        // themes, which was invisible on the white/light-green chip.
        color: checked ? "#14532d" : "#1e293b",
        background: checked ? "#dcfce7" : "#fff", borderRadius: 999,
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
  basic: { name: "", nature: "Private", logoUrl: "", regNumber: "", accreditation: "", establishedYear: "", website: "", phone: "", altPhone: "", email: "", emergencyNumber: "" },
  location: { address: "", city: "", district: "", state: "", lat: "", lng: "", parking: false, ambulanceEntrance: "", emergencyEntrance: "" },
  emergency: { available247: true, traumaCentre: false, ambulanceAvailable: true, icuAmbulance: false, neonatalAmbulance: false, emergencyContact: "", edStatus: "Open", waitingMins: "", receivingCapability: "Can receive" },
  departments: [] as string[],
  capacity: { totalBeds: "", availableBeds: "", icuBeds: "", icuAvailable: "", nicuBeds: "", picuBeds: "", generalBeds: "", isolationBeds: "", ventilators: "", oxygen: "Piped", bloodBank: false },
  doctors: [] as typeof EMPTY_DOCTOR[],
  facilities: [] as string[],
  services: ["Emergency care", "OPD"] as string[],
  operations: { open: true, emergency247: true, opdHours: "", visitingHours: "", admissionProcedure: "", referralProcedure: "", insurance: "", cashless: false },
  ambulance: { count: "", types: [] as string[], responseMins: "", chargePerKm: "", serviceRadiusKm: "", gpsTracking: false, contact: "" },
});

export default function RegisterHospitalPage() {
  const [f, setF] = useState(initial);
  const [customDept, setCustomDept] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminMpin, setAdminMpin] = useState("");
  const [msg, setMsg] = useState("");
  const [errs, setErrs] = useState<{ name?: string; adminName?: string; adminMpin?: string }>({});
  const [done, setDone] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  // Facility kind (schema enum: hospital | clinic | lab). Preselectable via
  // /register/facility?type=clinic etc. from the landing/register doors.
  const [facilityType, setFacilityType] = useState("hospital");

  useEffect(() => {
    try {
      const t = new URLSearchParams(window.location.search).get("type");
      if (t === "hospital" || t === "clinic" || t === "lab") setFacilityType(t);
    } catch { /* no window/query — keep default */ }
  }, []);

  // Restore autosaved draft (same shapes as live state).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.f) setF({ ...initial(), ...d.f });
        if (typeof d.adminName === "string") setAdminName(d.adminName);
        if (typeof d.adminMpin === "string") setAdminMpin(d.adminMpin);
        if (d.facilityType === "hospital" || d.facilityType === "clinic" || d.facilityType === "lab") setFacilityType(d.facilityType);
        if (typeof d.step === "number" && d.step >= 0 && d.step < STEPS.length) setStep(d.step);
      }
    } catch {
      // corrupt draft — start fresh
    }
  }, []);

  // Autosave draft on every change (cleared on success).
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ f, adminName, adminMpin, step, facilityType }));
    } catch {
      // storage unavailable — form still works
    }
  }, [f, adminName, adminMpin, step, facilityType]);

  const setS = (sec: string, key: string, val: any) =>
    setF((p: any) => ({ ...p, [sec]: { ...p[sec], [key]: val } }));
  const toggleArr = (sec: "departments" | "facilities" | "services", val: string) =>
    setF((p: any) => ({
      ...p,
      [sec]: (p[sec] as string[]).includes(val)
        ? (p[sec] as string[]).filter((x) => x !== val)
        : [...(p[sec] as string[]), val],
    }));
  const toggleAmbType = (val: string) =>
    setF((p: any) => ({
      ...p,
      ambulance: {
        ...p.ambulance,
        types: p.ambulance.types.includes(val)
          ? p.ambulance.types.filter((x: string) => x !== val)
          : [...p.ambulance.types, val],
      },
    }));

  const addDoctor = () => setF((p: any) => ({ ...p, doctors: [...p.doctors, { ...EMPTY_DOCTOR }] }));
  const setDoctor = (i: number, key: string, val: any) =>
    setF((p: any) => ({ ...p, doctors: p.doctors.map((d: any, j: number) => (j === i ? { ...d, [key]: val } : d)) }));
  const removeDoctor = (i: number) =>
    setF((p: any) => ({ ...p, doctors: p.doctors.filter((_: any, j: number) => j !== i) }));

  const canNext = () => {
    // Same required rules as before: hospital name (step 1) + admin login (step 3/submit).
    if (step === 0 && !f.basic.name.trim()) {
      setErrs((e) => ({ ...e, name: "Hospital name is required to continue." }));
      setMsg("Hospital name is required to continue.");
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
    if (!f.basic.name) e.name = "Hospital name is required.";
    if (!adminName.trim()) e.adminName = "Admin name is required.";
    if (!adminMpin.trim()) e.adminMpin = "Admin MPIN is required.";
    setErrs(e);
    if (!f.basic.name || !adminName || !adminMpin) {
      setMsg("Hospital name, admin name + admin MPIN are required.");
      return;
    }
    setBusy(true);
    const num = (v: any) => (v === "" || v === undefined ? undefined : Number(v));
    const payload = {
      adminName,
      adminMpin,
      adminEmail: f.basic.email,
      facilityType,
      facility: {
        ...f,
        location: { ...f.location, lat: num(f.location.lat), lng: num(f.location.lng) },
        emergency: { ...f.emergency, waitingMins: num(f.emergency.waitingMins) },
        capacity: {
          ...f.capacity,
          totalBeds: num(f.capacity.totalBeds), availableBeds: num(f.capacity.availableBeds),
          icuBeds: num(f.capacity.icuBeds), icuAvailable: num(f.capacity.icuAvailable),
          nicuBeds: num(f.capacity.nicuBeds), picuBeds: num(f.capacity.picuBeds),
          generalBeds: num(f.capacity.generalBeds), isolationBeds: num(f.capacity.isolationBeds),
          ventilators: num(f.capacity.ventilators),
        },
        ambulance: {
          ...f.ambulance,
          count: num(f.ambulance.count), responseMins: num(f.ambulance.responseMins),
          chargePerKm: num(f.ambulance.chargePerKm), serviceRadiusKm: num(f.ambulance.serviceRadiusKm),
        },
      },
    };
    const res = await fetch("/api/register/hospital", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (data.success) {
      setDone(data);
      setF(initial());
      setAdminName("");
      setAdminMpin("");
      setFacilityType("hospital");
      setErrs({});
      setStep(0);
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setMsg(`❌ ${data.message || "Failed"}`);
    }
  };

  const err = (m?: string) => m ? <p role="alert" style={{ color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "6px 10px", margin: "4px 0 0", fontWeight: 600 }}>{m}</p> : null;

  return (
    <main className="mc-page mc-stack" style={{ maxWidth: 860 }}>
      <h1 className="mc-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Hospital size={24} aria-hidden="true" />Register Facility — full details
      </h1>
      <p className="mc-sub">Step {Math.min(step + 1, STEPS.length)} of {STEPS.length} · only hospital name + admin login are mandatory · draft autosaves in this browser.</p>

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
              background: i === step ? "#16a34a" : i < step ? "#dcfce7" : "#f1f5f9",
              color: i === step ? "#fff" : i < step ? "#15803d" : "#64748b",
            }}
            title={t}
          >
            {i + 1}. {t}
          </button>
        ))}
      </div>
      <div style={{ height: 8, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }} role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        <div style={{ height: "100%", width: `${((step + 1) / STEPS.length) * 100}%`, background: "#16a34a", transition: "none" }} />
      </div>

      {msg && <p className={`mc-alert ${msg.includes("❌") ? "mc-alert-red" : "mc-alert-green"}`} style={{ fontWeight: 700 }} role="alert">{msg}</p>}
      {done && (
        <div className="mc-alert mc-alert-green">
          <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CircleCheck size={18} aria-hidden="true" />{done.facility.name} registered!
          </strong>
          <div style={{ marginTop: 6 }}>Facility ID: <span className="mc-code">{done.facility.facilityId}</span></div>
          <div>Admin MPIN: <span className="mc-code">{done.admin.mpin}</span> — use it on <a href="/facility/login">facility login</a>.</div>
        </div>
      )}

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 14px" }}>{step + 1}. {STEPS[step]}</h2>

        <form onSubmit={(e) => { e.preventDefault(); if (step < STEPS.length - 1) next(); else void submit(); }}>
        {step === 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Basic details</h3>
            <input className="mc-input" value={f.basic.name} onChange={(e) => { setS("basic", "name", e.target.value); if (e.target.value.trim()) setErrs((x) => ({ ...x, name: undefined })); }} placeholder="Facility name *" autoComplete="organization" />
            {err(errs.name)}
            <select className="mc-select" value={facilityType} onChange={(e) => setFacilityType(e.target.value)} aria-label="Facility type">
              <option value="hospital">Hospital</option>
              <option value="clinic">Clinic / OPD</option>
              <option value="lab">Test lab</option>
            </select>
            <p className="mc-sub" style={{ margin: 0 }}>
              {facilityType === "clinic"
                ? "Clinic staff log in via the Clinic box and land on the OPD desk."
                : facilityType === "lab"
                ? "Lab staff log in via the Private Lab box and land on the lab desk."
                : "Hospital staff log in via the Hospital box and land on the dashboard / their role panel."}
            </p>
            <div className="mc-form-grid-2">
              <select className="mc-select" value={f.basic.nature} onChange={(e) => setS("basic", "nature", e.target.value)} aria-label="Facility nature">
                {["Government", "Private", "Trust", "Multispecialty"].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input className="mc-input" value={f.basic.establishedYear} onChange={(e) => setS("basic", "establishedYear", e.target.value)} placeholder="Established year" inputMode="numeric" autoComplete="off" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.basic.regNumber} onChange={(e) => setS("basic", "regNumber", e.target.value)} placeholder="Registration number" autoComplete="off" />
              <input className="mc-input" value={f.basic.accreditation} onChange={(e) => setS("basic", "accreditation", e.target.value)} placeholder="Accreditation (e.g. NABH)" autoComplete="off" />
            </div>
            <input className="mc-input" value={f.basic.logoUrl} onChange={(e) => setS("basic", "logoUrl", e.target.value)} placeholder="Logo / photo URL" inputMode="url" autoComplete="off" />
            <input className="mc-input" value={f.basic.website} onChange={(e) => setS("basic", "website", e.target.value)} placeholder="Website" inputMode="url" autoComplete="url" />
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.basic.phone} onChange={(e) => setS("basic", "phone", e.target.value)} placeholder="Contact number" inputMode="tel" autoComplete="tel" />
              <input className="mc-input" value={f.basic.altPhone} onChange={(e) => setS("basic", "altPhone", e.target.value)} placeholder="Alternate number" inputMode="tel" autoComplete="tel" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" type="email" value={f.basic.email} onChange={(e) => setS("basic", "email", e.target.value)} placeholder="Email" autoComplete="email" />
              <input className="mc-input" value={f.basic.emergencyNumber} onChange={(e) => setS("basic", "emergencyNumber", e.target.value)} placeholder="Emergency number" inputMode="tel" autoComplete="tel" />
            </div>

            <h3 style={{ margin: "12px 0 0" }}>Location</h3>
            <input className="mc-input" value={f.location.address} onChange={(e) => setS("location", "address", e.target.value)} placeholder="Full address" autoComplete="street-address" />
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.location.city} onChange={(e) => setS("location", "city", e.target.value)} placeholder="City" autoComplete="address-level2" />
              <input className="mc-input" value={f.location.district} onChange={(e) => setS("location", "district", e.target.value)} placeholder="District" autoComplete="address-level1" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.location.state} onChange={(e) => setS("location", "state", e.target.value)} placeholder="State" autoComplete="address-level1" />
              <a className="mc-btn mc-btn-outline" href="https://www.openstreetmap.org" target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <MapPin size={16} aria-hidden="true" />Find coords on OpenStreetMap ↗
              </a>
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.location.lat} onChange={(e) => setS("location", "lat", e.target.value)} placeholder="Latitude" inputMode="decimal" autoComplete="off" />
              <input className="mc-input" value={f.location.lng} onChange={(e) => setS("location", "lng", e.target.value)} placeholder="Longitude" inputMode="decimal" autoComplete="off" />
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.location.ambulanceEntrance} onChange={(e) => setS("location", "ambulanceEntrance", e.target.value)} placeholder="Ambulance entrance" autoComplete="off" />
              <input className="mc-input" value={f.location.emergencyEntrance} onChange={(e) => setS("location", "emergencyEntrance", e.target.value)} placeholder="Emergency entrance" autoComplete="off" />
            </div>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
              <input type="checkbox" checked={f.location.parking} onChange={(e) => setS("location", "parking", e.target.checked)} style={{ width: 18, height: 18 }} />
              Parking available
            </label>
            <p className="mc-sub" style={{ margin: 0 }}>Distance & travel time are computed live on the AI map — no need to enter them.</p>

            <h3 style={{ margin: "12px 0 0" }}>Emergency</h3>
            <div className="mc-actions">
              {([["available247", "24×7 emergency"], ["traumaCentre", "Trauma centre"], ["ambulanceAvailable", "Ambulance available"], ["icuAmbulance", "ICU ambulance"], ["neonatalAmbulance", "Neonatal ambulance"]] as const).map(([k, label]) => (
                <Chip key={k} checked={(f.emergency as any)[k]} onToggle={() => setS("emergency", k, !(f.emergency as any)[k])}>{label}</Chip>
              ))}
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.emergency.emergencyContact} onChange={(e) => setS("emergency", "emergencyContact", e.target.value)} placeholder="Emergency contact" inputMode="tel" autoComplete="tel" />
              <select className="mc-select" value={f.emergency.edStatus} onChange={(e) => setS("emergency", "edStatus", e.target.value)} aria-label="Emergency department status">
                {["Open", "On divert", "Closed"].map((s) => <option key={s} value={s}>ED: {s}</option>)}
              </select>
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.emergency.waitingMins} onChange={(e) => setS("emergency", "waitingMins", e.target.value)} placeholder="Current waiting time (mins)" inputMode="numeric" autoComplete="off" />
              <select className="mc-select" value={f.emergency.receivingCapability} onChange={(e) => setS("emergency", "receivingCapability", e.target.value)} aria-label="Receiving capability">
                {["Can receive", "Limited", "Critical only"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Departments</h3>
            <div className="mc-actions">
              {DEPARTMENTS.map((d) => (
                <Chip key={d} checked={f.departments.includes(d)} onToggle={() => toggleArr("departments", d)}>{d}</Chip>
              ))}
            </div>
            <div className="mc-actions">
              <input className="mc-input" style={{ maxWidth: 260 }} value={customDept} onChange={(e) => setCustomDept(e.target.value)} placeholder="Other department…" autoComplete="off" />
              <button
                type="button"
                className="mc-btn mc-btn-outline"
                onClick={() => { if (customDept.trim()) { toggleArr("departments", customDept.trim()); setCustomDept(""); } }}
              >
                + Add
              </button>
            </div>

            <h3 style={{ margin: "12px 0 0" }}>Beds & capacity</h3>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.capacity.totalBeds} onChange={(e) => setS("capacity", "totalBeds", e.target.value)} placeholder="Total beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.availableBeds} onChange={(e) => setS("capacity", "availableBeds", e.target.value)} placeholder="Available beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.icuBeds} onChange={(e) => setS("capacity", "icuBeds", e.target.value)} placeholder="ICU beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.icuAvailable} onChange={(e) => setS("capacity", "icuAvailable", e.target.value)} placeholder="Available ICU beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.nicuBeds} onChange={(e) => setS("capacity", "nicuBeds", e.target.value)} placeholder="NICU beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.picuBeds} onChange={(e) => setS("capacity", "picuBeds", e.target.value)} placeholder="PICU beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.generalBeds} onChange={(e) => setS("capacity", "generalBeds", e.target.value)} placeholder="General beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.isolationBeds} onChange={(e) => setS("capacity", "isolationBeds", e.target.value)} placeholder="Isolation beds" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.capacity.ventilators} onChange={(e) => setS("capacity", "ventilators", e.target.value)} placeholder="Ventilators" inputMode="numeric" autoComplete="off" />
              <select className="mc-select" value={f.capacity.oxygen} onChange={(e) => setS("capacity", "oxygen", e.target.value)} aria-label="Oxygen supply">
                {["Piped", "Cylinders", "Both", "None"].map((o) => <option key={o} value={o}>Oxygen: {o}</option>)}
              </select>
            </div>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
              <input type="checkbox" checked={f.capacity.bloodBank} onChange={(e) => setS("capacity", "bloodBank", e.target.checked)} style={{ width: 18, height: 18 }} />
              Blood bank available
            </label>

            <h3 style={{ margin: "12px 0 0" }}>Doctors</h3>
            {f.doctors.map((d, i) => (
              <div key={i} className="mc-card mc-card-pad" style={{ background: "#f8fafc" }}>
                <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 8 }}>
                  <strong>Dr. #{i + 1}</strong>
                  <button type="button" className="mc-btn mc-btn-red" style={{ minHeight: 32, fontSize: "0.8rem" }} onClick={() => removeDoctor(i)}>Remove</button>
                </div>
                <div className="mc-form-grid-2">
                  <input className="mc-input" value={d.name} onChange={(e) => setDoctor(i, "name", e.target.value)} placeholder="Doctor name" autoComplete="off" />
                  <input className="mc-input" value={d.specialization} onChange={(e) => setDoctor(i, "specialization", e.target.value)} placeholder="Specialization" autoComplete="off" />
                  <input className="mc-input" value={d.qualification} onChange={(e) => setDoctor(i, "qualification", e.target.value)} placeholder="Qualification" autoComplete="off" />
                  <input className="mc-input" value={d.department} onChange={(e) => setDoctor(i, "department", e.target.value)} placeholder="Department" autoComplete="off" />
                  <input className="mc-input" value={d.experience} onChange={(e) => setDoctor(i, "experience", e.target.value)} placeholder="Experience" inputMode="numeric" autoComplete="off" />
                  <input className="mc-input" value={d.opdTimings} onChange={(e) => setDoctor(i, "opdTimings", e.target.value)} placeholder="OPD timings" autoComplete="off" />
                  <select className="mc-select" value={d.availability} onChange={(e) => setDoctor(i, "availability", e.target.value)} aria-label={`Doctor ${i + 1} availability`}>
                    {["Full-time", "Part-time", "On call", "Visiting"].map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                  <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                    <input type="checkbox" checked={d.emergencyDuty} onChange={(e) => setDoctor(i, "emergencyDuty", e.target.checked)} style={{ width: 18, height: 18 }} />
                    Emergency duty
                  </label>
                </div>
              </div>
            ))}
            <div><button type="button" className="mc-btn mc-btn-outline" onClick={addDoctor}>+ Add doctor</button></div>

            <h3 style={{ margin: "12px 0 0" }}>Facilities & services</h3>
            <div style={{ display: "grid", gap: 14 }}>
              <div>
                <p style={{ fontWeight: 700, margin: "0 0 8px" }}>Facilities</p>
                <div className="mc-actions">
                  {FACILITY_ITEMS.map((x) => (
                    <Chip key={x} checked={f.facilities.includes(x)} onToggle={() => toggleArr("facilities", x)}>{x}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontWeight: 700, margin: "0 0 8px" }}>Services</p>
                <div className="mc-actions">
                  {SERVICE_ITEMS.map((x) => (
                    <Chip key={x} checked={f.services.includes(x)} onToggle={() => toggleArr("services", x)}>{x}</Chip>
                  ))}
                </div>
              </div>
            </div>

            <h3 style={{ margin: "12px 0 0" }}>Operations</h3>
            <div className="mc-actions">
              <Chip checked={f.operations.open} onToggle={() => setS("operations", "open", !f.operations.open)}>Open now</Chip>
              <Chip checked={f.operations.emergency247} onToggle={() => setS("operations", "emergency247", !f.operations.emergency247)}>Emergency 24×7</Chip>
              <Chip checked={f.operations.cashless} onToggle={() => setS("operations", "cashless", !f.operations.cashless)}>Cashless treatment</Chip>
            </div>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.operations.opdHours} onChange={(e) => setS("operations", "opdHours", e.target.value)} placeholder="OPD hours" autoComplete="off" />
              <input className="mc-input" value={f.operations.visitingHours} onChange={(e) => setS("operations", "visitingHours", e.target.value)} placeholder="Visiting hours" autoComplete="off" />
            </div>
            <input className="mc-input" value={f.operations.admissionProcedure} onChange={(e) => setS("operations", "admissionProcedure", e.target.value)} placeholder="Admission procedure" autoComplete="off" />
            <input className="mc-input" value={f.operations.referralProcedure} onChange={(e) => setS("operations", "referralProcedure", e.target.value)} placeholder="Referral procedure" autoComplete="off" />
            <input className="mc-input" value={f.operations.insurance} onChange={(e) => setS("operations", "insurance", e.target.value)} placeholder="Insurance / TPA supported" autoComplete="off" />

            <h3 style={{ margin: "12px 0 0" }}>Ambulance</h3>
            <div className="mc-form-grid-2">
              <input className="mc-input" value={f.ambulance.count} onChange={(e) => setS("ambulance", "count", e.target.value)} placeholder="Ambulance count" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.ambulance.contact} onChange={(e) => setS("ambulance", "contact", e.target.value)} placeholder="Ambulance contact" inputMode="tel" autoComplete="tel" />
              <input className="mc-input" value={f.ambulance.responseMins} onChange={(e) => setS("ambulance", "responseMins", e.target.value)} placeholder="Avg response (mins)" inputMode="numeric" autoComplete="off" />
              <input className="mc-input" value={f.ambulance.chargePerKm} onChange={(e) => setS("ambulance", "chargePerKm", e.target.value)} placeholder="Charge per km" inputMode="decimal" autoComplete="off" />
              <input className="mc-input" value={f.ambulance.serviceRadiusKm} onChange={(e) => setS("ambulance", "serviceRadiusKm", e.target.value)} placeholder="Service radius (km)" inputMode="numeric" autoComplete="off" />
              <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                <input type="checkbox" checked={f.ambulance.gpsTracking} onChange={(e) => setS("ambulance", "gpsTracking", e.target.checked)} style={{ width: 18, height: 18 }} />
                GPS tracking
              </label>
            </div>
            <div className="mc-actions">
              {AMBULANCE_TYPES.map((t) => (
                <Chip key={t} checked={f.ambulance.types.includes(t)} onToggle={() => toggleAmbType(t)}>{t}</Chip>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: "4px 0 0" }}>Admin login</h3>
            <p className="mc-sub" style={{ margin: 0 }}>This login manages the hospital on the terminal + HR console.</p>
            <div className="mc-form-grid-2">
              <div>
                <input className="mc-input" value={adminName} onChange={(e) => { setAdminName(e.target.value); if (e.target.value.trim()) setErrs((x) => ({ ...x, adminName: undefined })); }} placeholder="Admin full name *" autoComplete="name" />
                {err(errs.adminName)}
              </div>
              <div>
                <input className="mc-input" value={adminMpin} onChange={(e) => { setAdminMpin(e.target.value); if (e.target.value.trim()) setErrs((x) => ({ ...x, adminMpin: undefined })); }} placeholder="Admin MPIN *" inputMode="numeric" autoComplete="new-password" />
                {err(errs.adminMpin)}
              </div>
            </div>
            <h3 style={{ margin: "12px 0 0" }}>Review</h3>
            <p className="mc-sub" style={{ margin: 0 }}>Check everything, then submit.</p>
            {[
              ["Facility", f.basic.name || "—"],
              ["Facility type", facilityType === "lab" ? "Test lab" : facilityType === "clinic" ? "Clinic / OPD" : "Hospital"],
              ["Nature", f.basic.nature],
              ["Contact", [f.basic.phone, f.basic.email].filter(Boolean).join(" · ") || "—"],
              ["Location", [f.location.address, f.location.city, f.location.state].filter(Boolean).join(", ") || "—"],
              ["Emergency", `${f.emergency.available247 ? "24×7" : "limited"} · ED ${f.emergency.edStatus} · ${f.emergency.receivingCapability}`],
              ["Departments", f.departments.join(", ") || "—"],
              ["Beds", `total ${f.capacity.totalBeds || "?"} · ICU ${f.capacity.icuBeds || "?"}`],
              ["Doctors", f.doctors.filter((d) => d.name.trim()).map((d) => d.name).join(", ") || "—"],
              ["Facilities", f.facilities.join(", ") || "—"],
              ["Services", f.services.join(", ") || "—"],
              ["Ambulances", `${f.ambulance.count || "?"} (${f.ambulance.types.join(", ") || "—"})`],
              ["Admin", adminName || "—"],
            ].map(([k, v]) => (
              <div key={k} className="mc-actions" style={{ justifyContent: "space-between", borderBottom: "1px solid #eef2f7", paddingBottom: 6 }}>
                <span className="mc-kv-label">{k}</span>
                <strong style={{ textAlign: "right", maxWidth: "70%" }}>{v}</strong>
              </div>
            ))}
            <button type="submit" disabled={busy} className="mc-btn mc-btn-green" style={{ minHeight: 48, fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Send size={18} aria-hidden="true" />{busy ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={18} aria-hidden="true" />Registering…</span> : "✓ Register Facility"}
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
