"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { PageSkeleton } from "@/components/page-skeleton";

const ROLES = ["admin", "hr", "doctor", "lab_technician", "receptionist", "pharmacist", "user", "patient", "superadmin"];
type Tab = "overview" | "hospitals" | "users" | "services";

const PALETTE = ["#2563eb", "#16a34a", "#d97706", "#7c3aed", "#dc2626", "#0891b2", "#64748b", "#db2777"];

const LICENSE_BADGE: Record<string, string> = {
  active: "mc-badge mc-badge-green",
  pending: "mc-badge mc-badge-amber",
  suspended: "mc-badge mc-badge-red",
  expired: "mc-badge mc-badge-gray",
};

function toDateInput(v: any): string {
  if (!v) return "";
  try {
    return new Date(v).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export default function SuperadminControlPage() {
  const { data: session, status } = useSession();
  const [tab, setTab] = useState<Tab>("overview");
  const [facilities, setFacilities] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [form, setForm] = useState({ name: "", mpin: "", role: "doctor", facilityType: "", facilityId: "", specialization: "" });
  const [newMpin, setNewMpin] = useState<Record<string, string>>({});
  const [newPass, setNewPass] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [hospitalSearch, setHospitalSearch] = useState("");
  const [selectedFacility, setSelectedFacility] = useState<string | null>(null);
  const [licenseForm, setLicenseForm] = useState({ status: "active", number: "", issuedAt: "", expiresAt: "", notes: "" });

  const load = async () => {
    const [c, a] = await Promise.all([
      fetch("/api/superadmin/control?limit=200").then((r) => r.json()).catch(() => ({})),
      fetch("/api/superadmin/analytics").then((r) => r.json()).catch(() => ({})),
    ]);
    if (c.success) {
      setFacilities(c.facilities || []);
      setUsers(c.users || []);
    }
    if (a.success) setAnalytics(a.analytics);
  };

  const loadHealth = async () => {
    setHealthLoading(true);
    const h = await fetch("/api/superadmin/health").then((r) => r.json()).catch(() => ({}));
    if (h.success) setHealth(h);
    setHealthLoading(false);
  };

  useEffect(() => {
    if (status === "authenticated") {
      void load();
      void loadHealth();
    }
  }, [status]);

  if (status === "loading") return <PageSkeleton />;
  if (status === "unauthenticated") {
    return (
      <div className="mc-page" style={{ maxWidth: 520 }}>
        <section className="mc-card mc-card-pad" style={{ textAlign: "center" }}>
          <h1 className="mc-title">Superadmin</h1>
          <p className="mc-sub" style={{ marginBottom: 16 }}>Platform owner login — controls everything.</p>
          <Link href="/login" className="mc-btn mc-btn-primary">Go to Login</Link>
        </section>
      </div>
    );
  }

  const act = async (body: any, okMsg: string) => {
    setMsg("");
    const res = await fetch("/api/superadmin/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(data.success ? `OK. ${okMsg}` : `FAILED. ${data.message || "Failed"}`);
    if (data.success) void load();
  };

  const openLicense = (f: any) => {
    setSelectedFacility(f.facilityId);
    setLicenseForm({
      status: f.license?.status || "active",
      number: f.license?.number || f.regNumber || "",
      issuedAt: toDateInput(f.license?.issuedAt),
      expiresAt: toDateInput(f.license?.expiresAt),
      notes: f.license?.notes || "",
    });
    setMsg("");
  };

  const saveLicense = async () => {
    if (!selectedFacility) return;
    await act(
      { action: "license-update", facilityId: selectedFacility, license: licenseForm },
      `License updated for ${selectedFacility}.`
    );
  };

  const filteredHospitals = facilities.filter((f) => {
    const q = hospitalSearch.trim().toLowerCase();
    if (!q) return true;
    return `${f.name} ${f.facilityId} ${f.city} ${f.facilityType}`.toLowerCase().includes(q);
  });

  return (
    <div className="mc-page mc-stack">
      <div className="mc-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="mc-title">Platform Control</h1>
          <p className="mc-sub">
            {(session?.user as any)?.name} · {facilities.length} facilities · {users.length} users · every app reads this same data
          </p>
        </div>
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="mc-btn mc-btn-cyan">Logout</button>
      </div>
      {msg && <p style={{ fontWeight: 700 }}>{msg}</p>}

      <div className="mc-actions" role="tablist" aria-label="Superadmin sections">
        {(["overview", "hospitals", "users", "services"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`mc-btn ${tab === t ? "mc-btn-primary" : "mc-btn-outline"}`} style={{ textTransform: "capitalize" }}>
            {t === "overview" ? "Analytics" : t === "hospitals" ? `Hospitals (${facilities.length})` : t === "users" ? `Users (${users.length})` : "Services"}
          </button>
        ))}
        <button onClick={() => { void load(); void loadHealth(); }} className="mc-btn mc-btn-gray">Refresh all</button>
      </div>

      {tab === "overview" && <OverviewTab analytics={analytics} />}

      {tab === "hospitals" && (
        <div className="mc-stack">
          <section className="mc-card">
            <div className="mc-card-head">
              <h2>Hospitals, clinics & labs ({filteredHospitals.length})</h2>
              <p>Every registered facility on the platform — pick one to review its license</p>
            </div>
            <div style={{ padding: "12px 18px 0" }}>
              <input className="mc-input" value={hospitalSearch} onChange={(e) => setHospitalSearch(e.target.value)} placeholder="Search by name, facility ID, city or type..." />
            </div>
            <div className="mc-table-wrap">
              <table className="mc-table">
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Type / City</th>
                    <th>License</th>
                    <th>Staff</th>
                    <th>Patients</th>
                    <th>Upcoming</th>
                    <th>Admin login</th>
                    <th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHospitals.map((f) => (
                    <tr key={f.facilityId} style={selectedFacility === f.facilityId ? { background: "#eff6ff" } : undefined}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{f.name}</div>
                        <div className="mc-sub" style={{ fontSize: "0.8rem" }}>{f.facilityId}{f.hasRegisterRecord ? "" : " · no register record"}</div>
                      </td>
                      <td style={{ textTransform: "capitalize" }}>{f.facilityType}{f.city ? ` · ${f.city}` : ""}</td>
                      <td><span className={LICENSE_BADGE[f.licenseStatus] ?? "mc-badge mc-badge-gray"}>{f.licenseStatus}</span></td>
                      <td>{f.staff} <span className="mc-sub">({f.doctors} Dr · {f.techs} lab)</span></td>
                      <td>{f.patients}</td>
                      <td>{f.upcomingAppointments}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{f.adminName || "—"}</div>
                        <div className="mc-sub" style={{ fontSize: "0.8rem" }}>
                          MPIN {f.adminMpin || "—"} · {f.adminHasPassword ? "has password" : "no password"}
                        </div>
                      </td>
                      <td>
                        <button onClick={() => openLicense(f)} className="mc-btn mc-btn-outline" style={{ minHeight: 34, fontSize: "0.8rem" }}>
                          License
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredHospitals.length === 0 && <p className="mc-sub" style={{ padding: 18 }}>No facilities match — register one on :3002.</p>}
          </section>

          {selectedFacility && (() => {
            const f = facilities.find((x) => x.facilityId === selectedFacility);
            if (!f) return null;
            return (
              <section className="mc-card mc-card-pad">
                <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                  <h2 style={{ margin: 0 }}>License review — {f.name}</h2>
                  <button onClick={() => setSelectedFacility(null)} className="mc-btn mc-btn-outline" style={{ minHeight: 34, fontSize: "0.8rem" }}>Close</button>
                </div>
                <div className="mc-form-grid-2" style={{ marginTop: 12 }}>
                  <div><span className="mc-kv-label">Registration number</span><p style={{ margin: "4px 0" }}>{f.regNumber || "—"}</p></div>
                  <div><span className="mc-kv-label">Accreditation</span><p style={{ margin: "4px 0" }}>{f.accreditation || "—"}</p></div>
                  <div><span className="mc-kv-label">Current status</span><p style={{ margin: "4px 0" }}><span className={LICENSE_BADGE[f.licenseStatus] ?? "mc-badge mc-badge-gray"}>{f.licenseStatus}</span></p></div>
                  <div><span className="mc-kv-label">Last verified</span><p style={{ margin: "4px 0" }}>{f.license?.verifiedAt ? new Date(f.license.verifiedAt).toLocaleString() : "—"}{f.license?.verifiedBy ? ` by ${f.license.verifiedBy}` : ""}</p></div>
                </div>
                <div className="mc-form-grid-2" style={{ marginTop: 12 }}>
                  <div>
                    <span className="mc-kv-label">Status</span>
                    <select className="mc-select" value={licenseForm.status} onChange={(e) => setLicenseForm({ ...licenseForm, status: e.target.value })}>
                      <option value="active">active</option>
                      <option value="pending">pending</option>
                      <option value="suspended">suspended</option>
                      <option value="expired">expired</option>
                    </select>
                  </div>
                  <div>
                    <span className="mc-kv-label">License number</span>
                    <input className="mc-input" value={licenseForm.number} onChange={(e) => setLicenseForm({ ...licenseForm, number: e.target.value })} placeholder="e.g. MH-CL-2024-0183" />
                  </div>
                  <div>
                    <span className="mc-kv-label">Issued on</span>
                    <input className="mc-input" type="date" value={licenseForm.issuedAt} onChange={(e) => setLicenseForm({ ...licenseForm, issuedAt: e.target.value })} />
                  </div>
                  <div>
                    <span className="mc-kv-label">Expires on</span>
                    <input className="mc-input" type="date" value={licenseForm.expiresAt} onChange={(e) => setLicenseForm({ ...licenseForm, expiresAt: e.target.value })} />
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <span className="mc-kv-label">Review notes</span>
                  <input className="mc-input" value={licenseForm.notes} onChange={(e) => setLicenseForm({ ...licenseForm, notes: e.target.value })} placeholder="e.g. Documents verified, renewal due next quarter" />
                </div>
                <div className="mc-actions" style={{ marginTop: 12 }}>
                  <button onClick={saveLicense} className="mc-btn mc-btn-green">Save license review</button>
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {tab === "users" && (
        <div className="mc-stack">
          <section className="mc-card">
            <div className="mc-card-head"><h2>Add anyone</h2><p>Any role, any facility — superadmin power</p></div>
            <div style={{ padding: 18, display: "grid", gap: 10 }}>
              <div className="mc-form-grid-2">
                <input className="mc-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name *" />
                <input className="mc-input" value={form.mpin} onChange={(e) => setForm({ ...form, mpin: e.target.value })} placeholder="MPIN *" inputMode="numeric" />
                <select className="mc-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <input className="mc-input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="Specialization" />
                <select className="mc-select" value={form.facilityType} onChange={(e) => setForm({ ...form, facilityType: e.target.value })}>
                  <option value="">No facility type</option>
                  <option value="hospital">hospital</option>
                  <option value="clinic">clinic</option>
                  <option value="lab">lab</option>
                </select>
                <input className="mc-input" value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })} placeholder="Facility ID (default FAC-HOSP-001)" />
              </div>
              <div>
                <button onClick={() => act({ action: "add", ...form }, `${form.name} added.`)} className="mc-btn mc-btn-green">+ Add</button>
              </div>
            </div>
          </section>

          <section className="mc-card">
            <div className="mc-card-head"><h2>All users ({users.length})</h2><p>Reset MPIN or password for any hospital login — OPD/lab login edits stay with each hospital&apos;s HR/admin</p></div>
            <div style={{ padding: 18, display: "grid", gap: 8 }}>
              {users.map((u) => (
                <div key={u._id} className="mc-actions" style={{ justifyContent: "space-between", borderBottom: "1px solid #eef2f7", paddingBottom: 8, flexWrap: "wrap", gap: 8 }}>
                  <span>
                    <strong>{u.name}</strong> <span className="mc-code">{u.role}</span>{" "}
                    <span className="mc-sub">{u.facilityId || "no facility"} · MPIN {u.mpin || "—"} · {u.hasPassword ? "has password" : "no password"}</span>
                  </span>
                  <span className="mc-actions" style={{ gap: 6, flexWrap: "wrap" }}>
                    <input
                      className="mc-input"
                      style={{ width: 110 }}
                      value={newMpin[u._id] || ""}
                      onChange={(e) => setNewMpin({ ...newMpin, [u._id]: e.target.value })}
                      placeholder="New MPIN"
                      inputMode="numeric"
                    />
                    <button onClick={() => act({ action: "reset-mpin", id: u._id, mpin: newMpin[u._id] }, `MPIN reset for ${u.name}.`)} className="mc-btn mc-btn-outline" style={{ minHeight: 34, fontSize: "0.8rem" }}>Reset MPIN</button>
                    <input
                      className="mc-input"
                      style={{ width: 140 }}
                      type="password"
                      value={newPass[u._id] || ""}
                      onChange={(e) => setNewPass({ ...newPass, [u._id]: e.target.value })}
                      placeholder="New password"
                    />
                    <button
                      onClick={() => {
                        act({ action: "reset-password", id: u._id, password: newPass[u._id] }, `Password reset for ${u.name}.`);
                        setNewPass({ ...newPass, [u._id]: "" });
                      }}
                      className="mc-btn mc-btn-outline"
                      style={{ minHeight: 34, fontSize: "0.8rem" }}
                    >
                      Reset password
                    </button>
                    <button onClick={() => act({ action: "remove", id: u._id }, `${u.name} removed.`)} className="mc-btn mc-btn-red" style={{ minHeight: 34, fontSize: "0.8rem" }}>Remove</button>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "services" && (
        <section className="mc-card">
          <div className="mc-card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2>Backend & services {health ? <span className={health.summary === "healthy" ? "mc-badge mc-badge-green" : "mc-badge mc-badge-red"}>{health.summary}{health.downCount > 0 ? ` · ${health.downCount} down` : ""}</span> : null}</h2>
              <p>Every platform service probed live{health?.checkedAt ? ` · checked ${new Date(health.checkedAt).toLocaleTimeString()}` : ""}</p>
            </div>
            <button onClick={loadHealth} disabled={healthLoading} className="mc-btn mc-btn-outline">{healthLoading ? "Probing..." : "Re-check"}</button>
          </div>
          <div className="mc-table-wrap">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Endpoint</th>
                  <th>Status</th>
                  <th>Latency</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {health && (
                  <tr>
                    <td style={{ fontWeight: 700 }}>MongoDB (shared)</td>
                    <td className="mc-sub">swasthara DB ping</td>
                    <td><span className={health.mongo.up ? "mc-badge mc-badge-green" : "mc-badge mc-badge-red"}>{health.mongo.up ? "UP" : "DOWN"}</span></td>
                    <td>{health.mongo.ms} ms</td>
                    <td className="mc-sub">{health.mongo.detail}</td>
                  </tr>
                )}
                {(health?.services || []).map((s: any) => (
                  <tr key={s.url}>
                    <td style={{ fontWeight: 700 }}>{s.name}</td>
                    <td className="mc-sub">{s.url}</td>
                    <td><span className={s.up ? "mc-badge mc-badge-green" : "mc-badge mc-badge-red"}>{s.up ? `UP${s.status ? ` · ${s.status}` : ""}` : "DOWN"}</span></td>
                    <td>{s.ms} ms</td>
                    <td className="mc-sub">{s.detail || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!health && <p className="mc-sub" style={{ padding: 18 }}>Probing services…</p>}
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="mc-card mc-card-pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div>
        <div className="mc-sub">{label}</div>
        <div style={{ fontSize: "1.8rem", fontWeight: 800 }}>{value}</div>
        {hint && <div className="mc-sub" style={{ fontSize: "0.8rem" }}>{hint}</div>}
      </div>
    </div>
  );
}

function Donut({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  const total = rows.reduce((t, r) => t + r.value, 0) || 1;
  const R = 54;
  const C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="mc-card mc-card-pad">
      <h3 style={{ margin: "0 0 10px" }}>{title}</h3>
      <div className="mc-actions" style={{ gap: 18, alignItems: "center" }}>
        <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={title}>
          <circle cx="70" cy="70" r={R} fill="none" stroke="#e2e8f0" strokeWidth="18" />
          {rows.map((r, i) => {
            const frac = r.value / total;
            const el = (
              <circle
                key={r.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={PALETTE[i % PALETTE.length]}
                strokeWidth="18"
                strokeDasharray={`${(frac * C).toFixed(1)} ${C.toFixed(1)}`}
                strokeDashoffset={(-acc * C).toFixed(1)}
                transform="rotate(-90 70 70)"
              />
            );
            acc += frac;
            return el;
          })}
          <text x="70" y="70" textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="800" fill="#0f172a">
            {total}
          </text>
        </svg>
        <div style={{ display: "grid", gap: 6 }}>
          {rows.map((r, i) => (
            <span key={r.label} className="mc-sub" style={{ display: "flex", alignItems: "center", gap: 8, textTransform: "capitalize" }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: PALETTE[i % PALETTE.length] }} />
              {r.label} — <strong>{r.value}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityChart({ keys, series }: { keys: string[]; series: { label: string; color: string; values: number[] }[] }) {
  const W = 720;
  const H = 220;
  const PAD = 28;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const n = keys.length;
  const step = (W - PAD * 2) / Math.max(1, n - 1);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const x = (i: number) => PAD + i * step;
  const path = (values: number[]) => values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="mc-card mc-card-pad">
      <div className="mc-actions" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>30-day activity</h3>
        <div className="mc-actions" style={{ gap: 12 }}>
          {series.map((s) => (
            <span key={s.label} className="mc-sub" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 18, height: 3, background: s.color, borderRadius: 2 }} />{s.label}
            </span>
          ))}
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="30-day activity">
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={PAD} x2={W - PAD} y1={y(max * f)} y2={y(max * f)} stroke="#e2e8f0" strokeWidth="1" />
              <text x={4} y={y(max * f) + 4} fontSize="10" fill="#64748b">{Math.round(max * f)}</text>
            </g>
          ))}
          {series.map((s) => (
            <path key={s.label} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
          ))}
          {keys.map((k, i) =>
            i % 5 === 0 ? (
              <text key={k} x={x(i)} y={H - 8} fontSize="10" fill="#64748b" textAnchor="middle">
                {k.slice(5)}
              </text>
            ) : null
          )}
        </svg>
      </div>
    </div>
  );
}

function OverviewTab({ analytics }: { analytics: any }) {
  if (!analytics) return <p className="mc-sub">Loading analytics…</p>;
  const t = analytics.totals || {};
  const occ = t.bedsTotal > 0 ? Math.round(((t.bedsTotal - t.bedsFree) / t.bedsTotal) * 100) : 0;
  return (
    <div className="mc-stack">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        <StatCard label="Facilities" value={t.facilities || 0} hint={`${t.hospitals || 0} hospitals · ${t.clinics || 0} clinics · ${t.labs || 0} labs`} />
        <StatCard label="Users" value={t.users || 0} hint="all roles, whole platform" />
        <StatCard label="Patients" value={t.patients || 0} hint="registered records" />
        <StatCard label="Appointments" value={t.appointments || 0} hint="all time" />
        <StatCard label="Case files" value={t.cases || 0} hint={`${t.activePrescriptions || 0} active prescriptions`} />
        <StatCard label="Bed occupancy" value={`${occ}%`} hint={`${t.bedsTotal - t.bedsFree || 0}/${t.bedsTotal || 0} beds used`} />
      </div>

      <ActivityChart
        keys={analytics.series.keys}
        series={[
          { label: "Patients", color: "#2563eb", values: analytics.series.patients },
          { label: "Appointments", color: "#16a34a", values: analytics.series.appointments },
          { label: "Cases", color: "#d97706", values: analytics.series.cases },
        ]}
      />

      <div className="mc-form-grid-2">
        <Donut title="Users by role" rows={(analytics.usersByRole || []).map((r: any) => ({ label: String(r._id || "unknown"), value: r.n }))} />
        <Donut title="Appointments by status" rows={(analytics.appointmentsByStatus || []).map((r: any) => ({ label: String(r._id || "unknown"), value: r.n }))} />
      </div>
      <div className="mc-form-grid-2">
        <Donut title="Facilities by type" rows={(analytics.facilitiesByType || []).map((r: any) => ({ label: String(r._id || "unknown"), value: r.n }))} />
        <Donut title="Test reports by status" rows={(analytics.testsByStatus || []).map((r: any) => ({ label: String(r._id || "unknown"), value: r.n }))} />
      </div>

      <section className="mc-card">
        <div className="mc-card-head"><h2>Per-facility performance</h2><p>Patients, upcoming visits, staff and beds per facility</p></div>
        <div className="mc-table-wrap">
          <table className="mc-table">
            <thead>
              <tr>
                <th>Facility</th>
                <th>Type</th>
                <th>Patients</th>
                <th>Upcoming</th>
                <th>Staff</th>
                <th>Beds free</th>
                <th>License</th>
              </tr>
            </thead>
            <tbody>
              {(analytics.perFacility || []).map((f: any) => (
                <tr key={f.facilityId}>
                  <td style={{ fontWeight: 700 }}>{f.name}<div className="mc-sub" style={{ fontSize: "0.8rem" }}>{f.facilityId}</div></td>
                  <td style={{ textTransform: "capitalize" }}>{f.type}</td>
                  <td>{f.patients}</td>
                  <td>{f.upcoming}</td>
                  <td>{f.staff}</td>
                  <td>{f.bedsFree}/{f.bedsTotal}</td>
                  <td><span className={LICENSE_BADGE[f.licenseStatus] ?? "mc-badge mc-badge-gray"}>{f.licenseStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
