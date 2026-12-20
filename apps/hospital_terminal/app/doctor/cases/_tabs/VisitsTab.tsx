"use client";

import { Empty, Field } from "@/components/common";
import { History, Hourglass, Save, Stethoscope } from "lucide-react";

export type SectionKey = "diagnosis" | "symptoms" | "notes" | "allergies" | "generalInfo" | "vitals" | "status";

// Visits tab (cases): case selector + active-case detail + section editing + audit/events.
// Extracted verbatim from app/doctor/cases/page.tsx — behavior identical.
export default function VisitsTab({
  pCases,
  activeCase,
  setSelectedCaseId,
  STATUS_BADGE,
  fmtDate,
  fmtDateTime,
  canWriteFull,
  canWriteGeneralInfo,
  startEditSection,
  editingSection,
  setEditingSection,
  editVitals,
  setEditVitals,
  editGeneral,
  setEditGeneral,
  editStatus,
  setEditStatus,
  editValue,
  setEditValue,
  editReason,
  setEditReason,
  savingSection,
  saveSection,
  showHistory,
  setShowHistory,
  historyData,
  historyLoading,
  loadHistory,
  fmtVal,
  facilityNameOf,
}: {
  pCases: any[];
  activeCase: any;
  setSelectedCaseId: (v: string) => void;
  STATUS_BADGE: Record<string, string>;
  fmtDate: (d?: string) => string;
  fmtDateTime: (d?: string) => string;
  canWriteFull: boolean;
  canWriteGeneralInfo: boolean;
  startEditSection: (s: SectionKey) => void;
  editingSection: SectionKey | null;
  setEditingSection: (v: SectionKey | null) => void;
  editVitals: any;
  setEditVitals: (v: any) => void;
  editGeneral: any;
  setEditGeneral: (v: any) => void;
  editStatus: string;
  setEditStatus: (v: string) => void;
  editValue: string;
  setEditValue: (v: string) => void;
  editReason: string;
  setEditReason: (v: string) => void;
  savingSection: boolean;
  saveSection: () => void;
  showHistory: boolean;
  setShowHistory: (v: boolean) => void;
  historyData: { audit: any[]; events: any[]; verification: any } | null;
  historyLoading: boolean;
  loadHistory: () => void;
  fmtVal: (v: any) => string;
  facilityNameOf: (r: any) => string;
}) {
  return (
    <div className="mc-stack">
      {pCases.length === 0 ? (
        <Empty text="No case files for this patient yet" hint="Use + New Case File above." icon={<Stethoscope size={40} aria-hidden="true" />} />
      ) : (
        <>
          <div className="mc-actions">
            {pCases.map((c: any) => (
              <button
                key={c._id}
                onClick={() => setSelectedCaseId(c._id)}
                className={`mc-btn ${(activeCase?._id === c._id) ? "mc-btn-primary" : "mc-btn-outline"}`}
                style={{ minHeight: 38 }}
              >
                {fmtDate(c.createdAt)} · {c.diagnosis?.slice(0, 22) || "Visit"}
              </button>
            ))}
          </div>
          {activeCase && (
            <div className="tcard on">
              <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                <h3 style={{ margin: 0 }}>{activeCase.diagnosis}</h3>
                <span className={STATUS_BADGE[activeCase.status] ?? "mc-badge mc-badge-gray"}>{activeCase.status}</span>
              </div>
              <p className="mc-sub" style={{ marginTop: 4 }}>{fmtDateTime(activeCase.createdAt)} · Dr. {activeCase.doctorName || "—"} · {facilityNameOf(activeCase)}</p>
              <p className="mc-sub" style={{ marginTop: 2 }}>
                <span className="mc-code">rev {activeCase.revision ?? 0}</span>
                {activeCase.contentHash ? <span className="mc-code" style={{ marginLeft: 6 }}>#{String(activeCase.contentHash).slice(0, 10)}</span> : null}
              </p>
              <div className="mc-actions" style={{ marginTop: 8 }}>
                {(canWriteFull
                  ? (["diagnosis", "symptoms", "notes", "allergies", "generalInfo", "vitals", "status"] as const)
                  : canWriteGeneralInfo
                    ? (["generalInfo"] as const)
                    : ([] as const)
                ).map((s) => (
                  <button key={s} onClick={() => startEditSection(s)} className="mc-btn mc-btn-outline" style={{ minHeight: 32, fontSize: "0.82rem" }}>
                    {s === "generalInfo" ? "general info" : s}
                  </button>
                ))}
                <button onClick={loadHistory} className="mc-btn mc-btn-outline" style={{ minHeight: 32, fontSize: "0.82rem" }}>
                  <History size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />History
                </button>
              </div>
              {editingSection && (
                <div className="mc-card mc-card-pad" style={{ marginTop: 12, background: "#fffbeb", borderColor: "#fcd34d" }}>
                  <p className="sec-title">Edit {editingSection} (independent update · rev {activeCase.revision ?? 0})</p>
                  {editingSection === "vitals" ? (
                    <div className="mc-form-grid-2">
                      {(["temperature", "bloodPressure", "heartRate", "respiratoryRate", "oxygenSaturation"] as const).map((k) => (
                        <Field key={k} label={k}>
                          <input className="mc-input" value={(editVitals as any)[k]} onChange={(e) => setEditVitals({ ...editVitals, [k]: e.target.value })} placeholder="—" />
                        </Field>
                      ))}
                    </div>
                  ) : editingSection === "generalInfo" ? (
                    <div className="mc-form-grid-2">
                      {(["age", "heightCm", "weightKg"] as const).map((k) => (
                        <Field key={k} label={k === "age" ? "Age (years)" : k === "heightCm" ? "Height (cm)" : "Weight (kg)"}>
                          <input className="mc-input" value={(editGeneral as any)[k]} onChange={(e) => setEditGeneral({ ...editGeneral, [k]: e.target.value })} placeholder="—" inputMode="decimal" />
                        </Field>
                      ))}
                    </div>
                  ) : editingSection === "status" ? (
                    <Field label="Status">
                      <select className="mc-select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                        <option value="active">Active</option>
                        <option value="followup">Follow-up</option>
                        <option value="closed">Closed</option>
                      </select>
                    </Field>
                  ) : (
                    <Field label={editingSection === "symptoms" || editingSection === "allergies" ? `${editingSection} (comma separated)` : editingSection}>
                      <input className="mc-input" value={editValue} onChange={(e) => setEditValue(e.target.value)} placeholder={editingSection === "diagnosis" ? "e.g. Viral fever" : "—"} />
                    </Field>
                  )}
                  <div style={{ marginTop: 10 }}>
                    <Field label="Change reason (optional, stored in audit)">
                      <input className="mc-input" value={editReason} onChange={(e) => setEditReason(e.target.value)} placeholder="e.g. Corrected after lab result" />
                    </Field>
                  </div>
                  <div className="mc-actions" style={{ marginTop: 10 }}>
                    <button onClick={saveSection} disabled={savingSection} className="mc-btn mc-btn-green">
                      {savingSection ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Hourglass size={16} aria-hidden="true" />Saving…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Save size={18} aria-hidden="true" />Save section</span>}
                    </button>
                    <button onClick={() => setEditingSection(null)} className="mc-btn mc-btn-outline">Cancel</button>
                  </div>
                </div>
              )}
              {showHistory && (
                <div className="mc-card mc-card-pad" style={{ marginTop: 12, background: "#f8fafc" }}>
                  <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                    <p className="sec-title" style={{ margin: 0 }}>Field audit + immutable events</p>
                    <button onClick={() => setShowHistory(false)} className="mc-btn mc-btn-outline" style={{ minHeight: 32, fontSize: "0.82rem" }}>Hide</button>
                  </div>
                  {historyLoading ? (
                    <p className="mc-sub">Loading history…</p>
                  ) : (
                    <>
                      {historyData?.verification && (
                        <p className="mc-sub" style={{ marginTop: 6 }}>
                          Event chain: {historyData.verification.valid
                            ? <strong style={{ color: "#15803d" }}>✓ verified ({historyData.verification.checked} events)</strong>
                            : <strong style={{ color: "#b91c1c" }}>✗ BROKEN at seq {historyData.verification.brokenAtSeq}</strong>}
                        </p>
                      )}
                      {(historyData?.audit || []).map((a: any) => (
                        <div key={a.field} style={{ marginTop: 10 }}>
                          <span className="mc-kv-label">{a.field} · current rev {a.currentRevision}</span>
                          {[...(a.history || [])].reverse().slice(0, 5).map((h: any, i: number) => (
                            <p key={i} className="mc-sub" style={{ margin: "3px 0" }}>
                              rev {h.revision} · {fmtVal(h.value)} — {h.changedByName || h.changedBy || "—"} · {fmtDateTime(h.changedAt)}
                              {h.reason ? ` · “${h.reason}”` : ""}
                            </p>
                          ))}
                          {(a.history || []).length > 5 && <p className="mc-sub">… {(a.history || []).length - 5} earlier change(s) — see API for full trail.</p>}
                        </div>
                      ))}
                      {(historyData?.events || []).length > 0 && (
                        <div style={{ marginTop: 10 }}>
                          <span className="mc-kv-label">events (append-only)</span>
                          {(historyData?.events || []).slice(-6).map((e: any) => (
                            <p key={e.seq} className="mc-sub" style={{ margin: "3px 0" }}>
                              #{e.seq} {e.type} — {e.actorName || "—"} · {fmtDateTime(e.createdAt)} · hash {String(e.hash).slice(0, 10)}
                            </p>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              <div style={{ marginTop: 12 }}>
                <span className="mc-kv-label">Symptoms</span>
                <div className="mc-actions" style={{ marginTop: 6 }}>
                  {(activeCase.symptoms || []).length > 0
                    ? activeCase.symptoms.map((s: string, i: number) => <span key={i} className="mc-badge mc-badge-gray">{s}</span>)
                    : <span className="mc-sub">—</span>}
                </div>
              </div>
              {activeCase.allergies && (Array.isArray(activeCase.allergies) ? activeCase.allergies.length > 0 : activeCase.allergies) && (
                <div className="mc-alert mc-alert-red" style={{ margin: "12px 0 0" }}>
                  <strong>⚠️ Allergies:</strong> {Array.isArray(activeCase.allergies) ? activeCase.allergies.join(", ") : activeCase.allergies}
                </div>
              )}
              {activeCase.generalInfo && Object.values(activeCase.generalInfo).some((x) => x !== null && x !== undefined && x !== "") && (
                <div className="kvgrid" style={{ marginTop: 12 }}>
                  <div><span className="mc-kv-label">Age</span><p className="mc-kv-value">{activeCase.generalInfo.age ?? "—"}{activeCase.generalInfo.age !== undefined && activeCase.generalInfo.age !== null ? " yrs" : ""}</p></div>
                  <div><span className="mc-kv-label">Height</span><p className="mc-kv-value">{activeCase.generalInfo.heightCm ?? "—"}{activeCase.generalInfo.heightCm ? " cm" : ""}</p></div>
                  <div><span className="mc-kv-label">Weight / BMI</span><p className="mc-kv-value">{activeCase.generalInfo.weightKg ?? "—"}{activeCase.generalInfo.weightKg ? " kg" : ""}{activeCase.generalInfo.bmi ? ` (BMI ${activeCase.generalInfo.bmi})` : ""}</p></div>
                </div>
              )}
              {activeCase.vitals && Object.values(activeCase.vitals).some(Boolean) && (
                <div className="kvgrid" style={{ marginTop: 12 }}>
                  <div><span className="mc-kv-label">Temp</span><p className="mc-kv-value">{activeCase.vitals.temperature ?? "—"}</p></div>
                  <div><span className="mc-kv-label">BP</span><p className="mc-kv-value">{activeCase.vitals.bloodPressure ?? "—"}</p></div>
                  <div><span className="mc-kv-label">HR / SpO2</span><p className="mc-kv-value">{activeCase.vitals.heartRate ?? "—"} / {activeCase.vitals.oxygenSaturation ?? "—"}</p></div>
                </div>
              )}
              <div style={{ marginTop: 12 }}>
                <span className="mc-kv-label">Doctor notes</span>
                <p style={{ margin: "4px 0 0" }}>{activeCase.notes || "—"}</p>
              </div>
            </div>
          )}
          {pCases.filter((c: any) => c._id !== activeCase?._id).map((c: any) => (
            <div key={c._id} className="tcard" onClick={() => setSelectedCaseId(c._id)} style={{ cursor: "pointer" }}>
              <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                <strong>{c.diagnosis}</strong>
                <span className={STATUS_BADGE[c.status] ?? "mc-badge mc-badge-gray"}>{c.status}</span>
              </div>
              <p className="mc-sub">{fmtDate(c.createdAt)} · Dr. {c.doctorName || "—"} · {(c.symptoms || []).join(", ") || "—"} · {facilityNameOf(c)}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
