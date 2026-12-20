"use client";

import { Empty } from "@/components/common";
import { AttachmentViewer, RangeBar } from "@/components/report-view";
import { ClipboardList } from "lucide-react";

// Tests tab (labs): per-report results + scanned attachments.
// Extracted verbatim from app/doctor/cases/page.tsx — behavior identical.
export default function LabsTab({
  pTests,
  TEST_BADGE,
  fmtDate,
  facilityNameOf,
}: {
  pTests: any[];
  TEST_BADGE: Record<string, string>;
  fmtDate: (d?: string) => string;
  facilityNameOf: (r: any) => string;
}) {
  return (
    <div className="mc-stack">
      {pTests.length === 0 ? (
        <Empty text="No test reports for this patient" icon={<ClipboardList size={40} aria-hidden="true" />} />
      ) : (
        pTests.map((t: any) => (
          <div key={t._id} className="mc-card mc-card-pad">
            <div className="mc-actions" style={{ justifyContent: "space-between" }}>
              <strong>{t.testName} <span className="mc-sub">· {t.testType || t.category || ""}</span></strong>
              <span style={{ display: "flex", gap: 6 }}>
                <span className="mc-badge mc-badge-gray">{t.priority || "normal"}</span>
                <span className={TEST_BADGE[t.status] ?? "mc-badge mc-badge-gray"}>{t.status}</span>
              </span>
            </div>
            <p className="mc-sub" style={{ marginTop: 4 }}>{fmtDate(t.reportDate || t.createdAt)} · Dr. {t.doctorName || "—"} · {facilityNameOf(t)}</p>
            {(t.results || []).length > 0 ? (
              <div className="mc-table-wrap" style={{ marginTop: 10 }}>
                <table className="mc-table">
                  <thead><tr><th>Parameter</th><th>Value vs baseline</th><th>Flag</th></tr></thead>
                  <tbody>
                    {t.results.map((r: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{r.parameter}</td>
                        <td><RangeBar value={r.value} unit={r.unit} referenceRange={r.referenceRange} flag={r.status} /></td>
                        <td>{r.status ? <span className={r.status === "normal" ? "mc-badge mc-badge-green" : r.status === "critical" ? "mc-badge mc-badge-red" : "mc-badge mc-badge-amber"}>{r.status}</span> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mc-sub" style={{ marginTop: 8 }}>{t.notes || "Result awaited."}</p>
            )}
            <AttachmentViewer attachments={t.attachments} />
          </div>
        ))
      )}
    </div>
  );
}
