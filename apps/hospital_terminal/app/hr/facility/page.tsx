"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PageSkeleton } from "@/components/page-skeleton";

const EMPTY_DOCTOR = { name: "", specialization: "", qualification: "", department: "", experience: "", availability: "", opdTimings: "", emergencyDuty: false };

function blankFacility(facilityId: string) {
  return {
    facilityId,
    facilityType: "hospital",
    basic: { name: "", nature: "", logoUrl: "", regNumber: "", accreditation: "", establishedYear: "", website: "", phone: "", altPhone: "", email: "", emergencyNumber: "" },
    location: { address: "", city: "", district: "", state: "", lat: "", lng: "", parking: false, ambulanceEntrance: "", emergencyEntrance: "" },
    emergency: { available247: false, traumaCentre: false, ambulanceAvailable: false, icuAmbulance: false, neonatalAmbulance: false, emergencyContact: "", edStatus: "", waitingMins: "", receivingCapability: "" },
    departments: [] as string[],
    capacity: { totalBeds: "", availableBeds: "", icuBeds: "", icuAvailable: "", nicuBeds: "", picuBeds: "", generalBeds: "", isolationBeds: "", ventilators: "", oxygen: "", bloodBank: false },
    doctors: [] as any[],
    facilities: [] as string[],
    services: [] as string[],
    operations: { open: true, emergency247: false, opdHours: "", visitingHours: "", admissionProcedure: "", referralProcedure: "", insurance: "", cashless: false },
    ambulance: { count: "", types: [] as string[], responseMins: "", chargePerKm: "", serviceRadiusKm: "", gpsTracking: false, contact: "" },
  };
}

export default function FacilityEditorPage() {
  const { status } = useSession();
  const [fac, setFac] = useState<any>(null);
  const [facilityId, setFacilityId] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch("/api/hr/facility");
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      const fid = data.facilityId || "";
      setFacilityId(fid);
      const base = blankFacility(fid);
      const doc = data.facility || {};
      // Deep-merge saved doc over blanks so new fields always render.
      const merged: any = { ...base, ...doc };
      for (const k of Object.keys(base)) {
        if (k === "facilityId" || k === "facilityType") continue;
        if (Array.isArray((base as any)[k])) merged[k] = Array.isArray(doc[k]) ? doc[k] : (base as any)[k];
        else if (typeof (base as any)[k] === "object") merged[k] = { ...(base as any)[k], ...(doc[k] || {}) };
      }
      setFac(merged);
    } else {
      setMsg(`FAILED. ${data.message || "Could not load hospital record."}`);
    }
  };

  useEffect(() => {
    if (status === "authenticated") void load();
  }, [status]);

  if (status === "loading") return <PageSkeleton stats={false} rows={4} />;
  if (status === "unauthenticated") {
    return (
      <div className="mc-page" style={{ maxWidth: 520 }}>
        <section className="mc-card mc-card-pad" style={{ textAlign: "center" }}>
          <h1 className="mc-title">Hospital profile</h1>
          <p className="mc-sub" style={{ marginBottom: 16 }}>HR/admin login required.</p>
          <Link href="/login" className="mc-btn mc-btn-primary">Go to Login</Link>
        </section>
      </div>
    );
  }

  const setSec = (section: string, key: string, value: any) => {
    setFac((f: any) => ({ ...f, [section]: { ...(f?.[section] || {}), [key]: value } }));
  };

  const save = async () => {
    setMsg("");
    setSaving(true);
    const res = await fetch("/api/hr/facility", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fac, facilityId }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    setMsg(data.success ? "OK. Hospital record saved." : `FAILED. ${data.message || "Could not save."}`);
    if (data.success) void load();
  };

  if (!fac) {
    return (
      <div className="mc-page mc-stack">
        <p className="mc-sub">Loading hospital record...</p>
        {msg && <p style={{ fontWeight: 600 }}>{msg}</p>}
      </div>
    );
  }

  const T = ({ s, k, label, ph }: { s: string; k: string; label: string; ph?: string }) => (
    <div>
      <span className="mc-kv-label">{label}</span>
      <input className="mc-input" value={fac?.[s]?.[k] ?? ""} onChange={(e) => setSec(s, k, e.target.value)} placeholder={ph || label} />
    </div>
  );
  const N = ({ s, k, label }: { s: string; k: string; label: string }) => (
    <div>
      <span className="mc-kv-label">{label}</span>
      <input className="mc-input" type="number" value={fac?.[s]?.[k] ?? ""} onChange={(e) => setSec(s, k, e.target.value === "" ? "" : Number(e.target.value))} placeholder={label} />
    </div>
  );
  const B = ({ s, k, label }: { s: string; k: string; label: string }) => (
    <label className="mc-actions" style={{ gap: 8, alignItems: "center" }}>
      <input type="checkbox" checked={!!fac?.[s]?.[k]} onChange={(e) => setSec(s, k, e.target.checked)} />
      <span>{label}</span>
    </label>
  );
  const C = ({ k, label, ph }: { k: "departments" | "facilities" | "services"; label: string; ph?: string }) => (
    <div>
      <span className="mc-kv-label">{label} (comma separated)</span>
      <input
        className="mc-input"
        value={Array.isArray(fac?.[k]) ? fac[k].join(", ") : ""}
        onChange={(e) => setFac((f: any) => ({ ...f, [k]: e.target.value.split(",").map((v: string) => v.trim()).filter(Boolean) }))}
        placeholder={ph || label}
      />
    </div>
  );

  return (
    <div className="mc-page mc-stack">
      <div className="mc-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="mc-title">Hospital profile</h1>
          <p className="mc-sub">Entire record for <span className="mc-code">{facilityId}</span> — HR and hospital admin only.</p>
        </div>
        <div className="mc-actions" style={{ gap: 8 }}>
          <Link href="/hr" className="mc-btn mc-btn-outline">← Back to HR</Link>
          <button onClick={save} disabled={saving} className="mc-btn mc-btn-green">{saving ? "Saving…" : "Save everything"}</button>
        </div>
      </div>
      {msg && <p style={{ fontWeight: 600 }}>{msg}</p>}

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>1 · Basic details</h2>
        <div className="mc-form-grid-2">
          <T s="basic" k="name" label="Hospital name *" />
          <T s="basic" k="nature" label="Nature (Government / Private / Trust)" />
          <T s="basic" k="regNumber" label="Registration number" />
          <T s="basic" k="accreditation" label="Accreditation (e.g. NABH)" />
          <T s="basic" k="establishedYear" label="Established year" />
          <T s="basic" k="website" label="Website" />
          <T s="basic" k="phone" label="Phone" />
          <T s="basic" k="altPhone" label="Alternate phone" />
          <T s="basic" k="email" label="Email" />
          <T s="basic" k="emergencyNumber" label="Emergency number" />
        </div>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>2 · Location</h2>
        <div className="mc-form-grid-2">
          <T s="location" k="address" label="Address" />
          <T s="location" k="city" label="City" />
          <T s="location" k="district" label="District" />
          <T s="location" k="state" label="State" />
          <N s="location" k="lat" label="Latitude" />
          <N s="location" k="lng" label="Longitude" />
          <T s="location" k="ambulanceEntrance" label="Ambulance entrance" />
          <T s="location" k="emergencyEntrance" label="Emergency entrance" />
          <B s="location" k="parking" label="Parking available" />
        </div>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>3 · Emergency & ambulance readiness</h2>
        <div className="mc-form-grid-2">
          <B s="emergency" k="available247" label="Emergency 24×7" />
          <B s="emergency" k="traumaCentre" label="Trauma centre" />
          <B s="emergency" k="ambulanceAvailable" label="Ambulance available" />
          <B s="emergency" k="icuAmbulance" label="ICU ambulance" />
          <B s="emergency" k="neonatalAmbulance" label="Neonatal ambulance" />
          <T s="emergency" k="emergencyContact" label="Emergency contact" />
          <T s="emergency" k="edStatus" label="ED status (Open / On divert / Closed)" />
          <N s="emergency" k="waitingMins" label="Waiting (mins)" />
          <T s="emergency" k="receivingCapability" label="Receiving capability" />
        </div>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>4 · Departments</h2>
        <C k="departments" label="Departments" ph="Cardiology, Orthopaedics, Pediatrics" />
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>5 · Beds & critical-care capacity</h2>
        <div className="mc-form-grid-2">
          <N s="capacity" k="totalBeds" label="Total beds" />
          <N s="capacity" k="availableBeds" label="Available beds" />
          <N s="capacity" k="icuBeds" label="ICU beds" />
          <N s="capacity" k="icuAvailable" label="ICU available" />
          <N s="capacity" k="nicuBeds" label="NICU beds" />
          <N s="capacity" k="picuBeds" label="PICU beds" />
          <N s="capacity" k="generalBeds" label="General beds" />
          <N s="capacity" k="isolationBeds" label="Isolation beds" />
          <N s="capacity" k="ventilators" label="Ventilators" />
          <T s="capacity" k="oxygen" label="Oxygen (Piped / Cylinders / Both)" />
          <B s="capacity" k="bloodBank" label="Blood bank" />
        </div>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>6 · Doctors & medical staff ({(fac.doctors || []).length})</h2>
        {(fac.doctors || []).map((d: any, i: number) => (
          <div key={i} className="mc-card mc-card-pad" style={{ marginBottom: 10, background: "#f8fafc" }}>
            <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 8 }}>
              <strong>Doctor #{i + 1}</strong>
              <button
                onClick={() => setFac((f: any) => ({ ...f, doctors: (f.doctors || []).filter((_: any, x: number) => x !== i) }))}
                className="mc-btn mc-btn-red"
                style={{ minHeight: 32, fontSize: "0.8rem" }}
              >
                Remove
              </button>
            </div>
            <div className="mc-form-grid-2">
              {(["name", "specialization", "qualification", "department", "experience", "availability", "opdTimings"] as const).map((k) => (
                <div key={k}>
                  <span className="mc-kv-label">{k}</span>
                  <input
                    className="mc-input"
                    value={d[k] || ""}
                    onChange={(e) => setFac((f: any) => ({ ...f, doctors: (f.doctors || []).map((x: any, y: number) => (y === i ? { ...x, [k]: e.target.value } : x)) }))}
                    placeholder={k}
                  />
                </div>
              ))}
              <label className="mc-actions" style={{ gap: 8, alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={!!d.emergencyDuty}
                  onChange={(e) => setFac((f: any) => ({ ...f, doctors: (f.doctors || []).map((x: any, y: number) => (y === i ? { ...x, emergencyDuty: e.target.checked } : x)) }))}
                />
                <span>Emergency duty</span>
              </label>
            </div>
          </div>
        ))}
        <button onClick={() => setFac((f: any) => ({ ...f, doctors: [...(f.doctors || []), { ...EMPTY_DOCTOR }] }))} className="mc-btn mc-btn-outline">
          + Add doctor
        </button>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>7 · Facilities checklist</h2>
        <C k="facilities" label="Facilities" ph="Pharmacy, Cafeteria, Parking" />
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>8 · Services checklist</h2>
        <C k="services" label="Services" ph="X-Ray, Pathology, Dialysis" />
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>9 · Operations</h2>
        <div className="mc-form-grid-2">
          <B s="operations" k="open" label="Open for admissions" />
          <B s="operations" k="emergency247" label="Emergency 24×7 (ops)" />
          <B s="operations" k="cashless" label="Cashless facility" />
          <T s="operations" k="opdHours" label="OPD hours" />
          <T s="operations" k="visitingHours" label="Visiting hours" />
          <T s="operations" k="admissionProcedure" label="Admission procedure" />
          <T s="operations" k="referralProcedure" label="Referral procedure" />
          <T s="operations" k="insurance" label="Insurance" />
        </div>
      </section>

      <section className="mc-card mc-card-pad">
        <h2 style={{ margin: "0 0 10px" }}>10 · Ambulance fleet</h2>
        <div className="mc-form-grid-2">
          <N s="ambulance" k="count" label="Ambulance count" />
          <div>
            <span className="mc-kv-label">Types (comma separated)</span>
            <input
              className="mc-input"
              value={Array.isArray(fac?.ambulance?.types) ? fac.ambulance.types.join(", ") : ""}
              onChange={(e) => setFac((f: any) => ({ ...f, ambulance: { ...(f?.ambulance || {}), types: e.target.value.split(",").map((v: string) => v.trim()).filter(Boolean) } }))}
              placeholder="BLS, ALS, ICU"
            />
          </div>
          <N s="ambulance" k="responseMins" label="Response (mins)" />
          <N s="ambulance" k="chargePerKm" label="Charge per km" />
          <N s="ambulance" k="serviceRadiusKm" label="Service radius (km)" />
          <T s="ambulance" k="contact" label="Ambulance contact" />
          <B s="ambulance" k="gpsTracking" label="GPS tracking" />
        </div>
      </section>

      <div className="mc-actions">
        <button onClick={save} disabled={saving} className="mc-btn mc-btn-green">{saving ? "Saving…" : "Save everything"}</button>
        {msg && <p style={{ fontWeight: 600 }}>{msg}</p>}
      </div>
    </div>
  );
}
