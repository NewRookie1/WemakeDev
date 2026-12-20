"use client";

import { Empty } from "@/components/common";
import { Hourglass, UserRound } from "lucide-react";

export type HistoryFilter = "all" | "visit" | "rx" | "lab";

// Overview tab (default): identity + latest diagnosis + next step + full timeline.
// Extracted verbatim from app/doctor/cases/page.tsx — behavior identical.
export default function OverviewTab({
  activePatient,
  activeCase,
  pCases,
  pRx,
  pTests,
  facilityNameOf,
  fmtDate,
  historyFilter,
  setHistoryFilter,
}: {
  activePatient: any;
  activeCase: any;
  pCases: any[];
  pRx: any[];
  pTests: any[];
  facilityNameOf: (r: any) => string;
  fmtDate: (d?: string) => string;
  historyFilter: HistoryFilter;
  setHistoryFilter: (v: HistoryFilter) => void;
}) {
  return (
    <div className="mc-stack">
      <div className="kvgrid">
        <div className="mc-card mc-card-pad"><p className="sec-title"><UserRound size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Identity</p>
          <p className="mc-sub">ID <b>{activePatient.patientId}</b><br />Registered {fmtDate(activePatient.createdAt)}<br />{activePatient.notes || "No extra notes."}</p>
        </div>
        <div className="mc-card mc-card-pad"><p className="sec-title">Latest diagnosis</p>
          {activeCase ? (<><strong>{activeCase.diagnosis}</strong><p className="mc-sub">{fmtDate(activeCase.createdAt)} · Dr. {activeCase.doctorName || "—"} · {(activeCase.symptoms || []).join(", ") || "—"}</p><p className="mc-sub">{facilityNameOf(activeCase)}</p></>) : (<p className="mc-sub">No visits yet — create the first case file above.</p>)}
        </div>
        <div className="mc-card mc-card-pad"><p className="sec-title">Next step</p>
          <p className="mc-sub">
            {pTests.some((t: any) => t.status === "pending" || t.status === "in_progress") ? "Lab result(s) pending — check Tests tab." : pRx.some((r: any) => r.status === "active") ? "Active prescription — review Medicines tab." : activeCase?.status === "followup" ? "Follow-up due — book in Appointments." : "No pending actions."}
          </p>
        </div>
      </div>

      <div>
        <div className="mc-actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <p className="sec-title" style={{ margin: 0 }}>Complete history — diagnoses, prescriptions & tests</p>
        </div>
        <div className="mc-actions" style={{ marginTop: 8 }} role="tablist" aria-label="Filter history">
          {(["all", "visit", "rx", "lab"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setHistoryFilter(k)}
              className={`mc-btn ${historyFilter === k ? "mc-btn-primary" : "mc-btn-outline"}`}
              style={{ minHeight: 34, fontSize: "0.85rem" }}
            >
              {k === "all" ? `All (${pCases.length + pRx.length + pTests.length})` : k === "visit" ? `Visits (${pCases.length})` : k === "rx" ? `Prescriptions (${pRx.length})` : `Tests (${pTests.length})`}
            </button>
          ))}
        </div>
        {pCases.length === 0 && pRx.length === 0 && pTests.length === 0 ? (
          <Empty text="Nothing recorded yet for this patient" icon={<Hourglass size={40} aria-hidden="true" />} />
        ) : (
          <div className="timeline" style={{ marginTop: 12, maxHeight: 520, overflowY: "auto", paddingRight: 6 }}>
            {[...pCases.map((c: any) => ({
              at: c.createdAt,
              label: `Visit — ${c.diagnosis}`,
              sub: `Dr. ${c.doctorName || "—"} · ${fmtDate(c.createdAt)} · ${facilityNameOf(c)}${(c.symptoms || []).length ? ` · ${(c.symptoms || []).join(", ")}` : ""}${c.notes ? ` · “${String(c.notes).slice(0, 80)}”` : ""}`,
              kind: "visit", id: c._id,
            })),
              ...pRx.map((r: any) => ({
                at: r.createdAt,
                label: `Prescription — ${(r.medications || []).length} medicine(s)`,
                sub: `Dr. ${r.doctorName || "—"} · ${fmtDate(r.createdAt)} · ${r.status} · ${facilityNameOf(r)} · ${(r.medications || []).map((m: any) => `${m.name}${m.dosage ? ` ${m.dosage}` : ""}`).join(", ").slice(0, 120)}`,
                kind: "rx", id: r._id,
              })),
              ...pTests.map((t: any) => ({
                at: t.createdAt,
                label: `Lab — ${t.testName}`,
                sub: `${t.status} · ${fmtDate(t.reportDate || t.createdAt)} · ${facilityNameOf(t)}${(t.results || []).length ? ` · ${(t.results || []).map((x: any) => `${x.parameter}: ${x.value}${x.unit ? " " + x.unit : ""}`).join("; ").slice(0, 120)}` : ""}${(t.attachments || []).length ? ` · ${t.attachments.length} scan(s)` : ""}`,
                kind: "lab", id: t._id,
              })),
            ].sort((a, b) => +new Date(b.at) - +new Date(a.at))
              .filter((e: any) => historyFilter === "all" || e.kind === historyFilter)
              .map((e: any) => (
                <div key={`${e.kind}-${e.id}`} className="tcard">
                  <strong>{e.label}</strong>
                  <p className="mc-sub" style={{ marginTop: 2 }}>{e.sub}</p>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
