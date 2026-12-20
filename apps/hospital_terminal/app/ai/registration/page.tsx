"use client";

import { useMemo, useState } from "react";
import {
  CircleCheck,
  ClipboardList,
  Hospital,
  Hourglass,
  Send,
} from "lucide-react";
import { registerFacility } from "@/lib/ai-engine";
import { notify } from "@/lib/alert";

const TESTS = [
  "CBC",
  "LFT",
  "KFT",
  "Blood Sugar",
  "HbA1c",
  "Thyroid Profile",
  "Lipid Profile",
  "X-Ray",
  "CT Scan",
  "MRI",
  "Ultrasound",
  "ECG",
  "2D Echo",
  "Spirometry",
  "Biopsy",
  "Urine Analysis",
];
const SPECIALTIES = [
  "Cardiology",
  "Neurology",
  "Oncology",
  "Orthopedics",
  "Gastroenterology",
  "Pulmonology",
  "Pediatrics",
  "Gynecology",
  "Radiology",
  "Emergency Medicine",
];
const FACILITIES = [
  "Blood Bank",
  "Dialysis Unit",
  "Physiotherapy",
  "Pharmacy",
  "Ambulance Service",
  "Telemedicine",
  "NICU",
  "Burn Unit",
];

function Toggle({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`ai-btn ${on ? "" : "ai-btn-ghost"}`}
      style={{ fontSize: "0.76rem" }}
    >
      {on ? "✓ " : ""}
      {label}
    </button>
  );
}

export default function AiRegistrationPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [type, setType] = useState("hospital");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [doctors, setDoctors] = useState(1);
  const [emergency, setEmergency] = useState(true);
  const [allDay, setAllDay] = useState(true);
  const [lat, setLat] = useState("19.0760");
  const [lng, setLng] = useState("72.8777");
  const [depts, setDepts] = useState<string[]>(["General Medicine"]);
  const [docList, setDocList] = useState<string[]>([""]);
  const [tests, setTests] = useState<Set<string>>(new Set(["CBC"]));
  const [specs, setSpecs] = useState<Set<string>>(new Set(["Cardiology"]));
  const [facs, setFacs] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [doneId, setDoneId] = useState("");
  const [error, setError] = useState("");

  const toggleSet = (
    s: Set<string>,
    v: string,
    apply: (n: Set<string>) => void,
  ) => {
    const n = new Set(s);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    apply(n);
  };

  const review = useMemo(
    () => ({
      name,
      type,
      phone,
      city,
      doctors,
      emergency,
      allDay,
      depts: depts.filter(Boolean),
      docs: docList.filter(Boolean),
      services: [...tests, ...specs, ...facs],
    }),
    [
      name,
      type,
      phone,
      city,
      doctors,
      emergency,
      allDay,
      depts,
      docList,
      tests,
      specs,
      facs,
    ],
  );

  const submit = async () => {
    if (!name.trim()) {
      await notify("Please give the facility a name first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await registerFacility({
        facility_name: name,
        facility_type: type,
        phone,
        city,
        total_doctors: doctors,
        is_emergency: emergency,
        is_24_7: allDay,
        lat: Number(lat) || 19.076,
        lng: Number(lng) || 72.8777,
        departments: depts,
        doctors_list: docList,
        specializations: [...specs],
        diagnostic_tests: [...tests],
        special_facilities: [...facs],
      });
      setDoneId(res.facility_id || "Registered (no id returned)");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Registration failed — is the AI engine running?",
      );
    } finally {
      setBusy(false);
    }
  };

  if (doneId) {
    return (
      <div className="ai-panel" style={{ textAlign: "center", padding: 40 }}>
        <div
          style={{ fontSize: 44, display: "flex", justifyContent: "center" }}
        >
          <CircleCheck size={20} aria-hidden="true" />
        </div>
        <h2>Registration Successful!</h2>
        <p className="ai-muted">Added to Swasthara AI network</p>
        <p>
          <code>FACILITY ID: {doneId}</code>
        </p>
        <div className="ai-row" style={{ justifyContent: "center" }}>
          <button
            className="ai-btn ai-btn-ghost"
            onClick={() => {
              setDoneId("");
              setStep(1);
            }}
          >
            Register Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ai-hdr">
        <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Hospital size={24} aria-hidden="true" />
          Register Facility
        </h1>
        <p>Submit facility details for registration.</p>
      </div>

      <div className="ai-steps">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`ai-step ${step === i ? "on" : ""}`}>
            Step {i}
          </span>
        ))}
      </div>

      <div className="ai-panel">
        {step === 1 && (
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            <div style={{ gridColumn: "span 2" }}>
              <label className="ai-label">Facility Name *</label>
              <input
                className="ai-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="City General Hospital"
              />
            </div>
            <div>
              <label className="ai-label">Type</label>
              <select
                className="ai-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="hospital">Hospital</option>
                <option value="clinic">Clinic</option>
                <option value="lab">Lab</option>
              </select>
            </div>
            <div>
              <label className="ai-label">Phone</label>
              <input
                className="ai-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91-..."
              />
            </div>
            <div>
              <label className="ai-label">City</label>
              <input
                className="ai-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
              />
            </div>
            <div>
              <label className="ai-label">Doctors</label>
              <input
                className="ai-input"
                type="number"
                value={doctors}
                onChange={(e) => setDoctors(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="ai-label">Latitude</label>
              <input
                className="ai-input"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
            </div>
            <div>
              <label className="ai-label">Longitude</label>
              <input
                className="ai-input"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
              />
            </div>
            <label className="ai-kv">
              <input
                type="checkbox"
                checked={emergency}
                onChange={(e) => setEmergency(e.target.checked)}
              />{" "}
              Emergency&nbsp;&nbsp;
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
              />{" "}
              24/7
            </label>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3>Departments</h3>
            {depts.map((d, i) => (
              <div key={i} className="ai-row" style={{ marginBottom: 8 }}>
                <input
                  className="ai-input"
                  value={d}
                  onChange={(e) =>
                    setDepts((prev) =>
                      prev.map((x, j) => (j === i ? e.target.value : x)),
                    )
                  }
                  placeholder="Department name"
                />
                <button
                  className="ai-btn ai-btn-ghost"
                  onClick={() =>
                    setDepts((prev) => prev.filter((_, j) => j !== i))
                  }
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              className="ai-btn ai-btn-ghost"
              onClick={() => setDepts((p) => [...p, ""])}
            >
              ＋ Add Department
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3>Medical Staff</h3>
            {docList.map((d, i) => (
              <div key={i} className="ai-row" style={{ marginBottom: 8 }}>
                <input
                  className="ai-input"
                  value={d}
                  onChange={(e) =>
                    setDocList((prev) =>
                      prev.map((x, j) => (j === i ? e.target.value : x)),
                    )
                  }
                  placeholder="Full Name (Specialisation)"
                />
                <button
                  className="ai-btn ai-btn-ghost"
                  onClick={() =>
                    setDocList((prev) => prev.filter((_, j) => j !== i))
                  }
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              className="ai-btn ai-btn-ghost"
              onClick={() => setDocList((p) => [...p, ""])}
            >
              ＋ Add Doctor
            </button>
          </div>
        )}

        {step === 4 && (
          <div>
            <h3>Diagnostic Tests</h3>
            <div className="ai-row" style={{ marginBottom: 12 }}>
              {TESTS.map((t) => (
                <Toggle
                  key={t}
                  label={t}
                  on={tests.has(t)}
                  onClick={() => toggleSet(tests, t, setTests)}
                />
              ))}
            </div>
            <h3>Specialties</h3>
            <div className="ai-row" style={{ marginBottom: 12 }}>
              {SPECIALTIES.map((t) => (
                <Toggle
                  key={t}
                  label={t}
                  on={specs.has(t)}
                  onClick={() => toggleSet(specs, t, setSpecs)}
                />
              ))}
            </div>
            <h3>Special Facilities</h3>
            <div className="ai-row">
              {FACILITIES.map((t) => (
                <Toggle
                  key={t}
                  label={t}
                  on={facs.has(t)}
                  onClick={() => toggleSet(facs, t, setFacs)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <ClipboardList size={20} aria-hidden="true" />
              Review
            </h3>
            <pre className="ai-kv" style={{ whiteSpace: "pre-wrap" }}>
              {JSON.stringify(review, null, 2)}
            </pre>
            {error && <p style={{ color: "#f43f5e" }}>{error}</p>}
          </div>
        )}

        <div
          className="ai-row"
          style={{ marginTop: 16, justifyContent: "space-between" }}
        >
          <button
            className="ai-btn ai-btn-ghost"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            ← Back
          </button>
          {step < 5 ? (
            <button
              className="ai-btn"
              onClick={async () => {
                if (step === 1 && !name.trim()) {
                  await notify("Please fill the facility name first.");
                  return;
                }
                setStep((s) => Math.min(5, s + 1));
              }}
            >
              Next →
            </button>
          ) : (
            <button
              className="ai-btn"
              disabled={busy}
              onClick={() => void submit()}
            >
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                {busy ? (
                  <Hourglass size={18} aria-hidden="true" />
                ) : (
                  <Send size={18} aria-hidden="true" />
                )}
                {busy ? "Submitting…" : "Submit Registration"}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
