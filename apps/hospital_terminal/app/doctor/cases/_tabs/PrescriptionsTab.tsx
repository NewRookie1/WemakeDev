"use client";

import { Empty } from "@/components/common";
import { Pill } from "lucide-react";

// Prescriptions tab (rx): per-prescription medicine tables.
// Extracted verbatim from app/doctor/cases/page.tsx — behavior identical.
export default function PrescriptionsTab({
  pRx,
  RX_BADGE,
  fmtDate,
  facilityNameOf,
}: {
  pRx: any[];
  RX_BADGE: Record<string, string>;
  fmtDate: (d?: string) => string;
  facilityNameOf: (r: any) => string;
}) {
  return (
    <div className="mc-stack">
      {pRx.length === 0 ? (
        <Empty text="No prescriptions for this patient" icon={<Pill size={40} aria-hidden="true" />} />
      ) : (
        pRx.map((rx: any) => (
          <div key={rx._id} className="mc-card">
            <div className="mc-card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div>
                <h2 style={{ fontSize: "1rem" }}>{fmtDate(rx.createdAt)} · Dr. {rx.doctorName || "—"}</h2>
                <p>{rx.notes || `${(rx.medications || []).length} medicine(s)`} · {facilityNameOf(rx)}</p>
              </div>
              <span className={RX_BADGE[rx.status] ?? "mc-badge mc-badge-gray"}>{rx.status}</span>
            </div>
            <div className="mc-table-wrap">
              <table className="mc-table">
                <thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
                <tbody>
                  {(rx.medications || []).map((m: any, i: number) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td style={{ fontWeight: 700 }}>{m.name}</td>
                      <td>{m.dosage || "—"}</td>
                      <td>{m.frequency || "—"}{m.mealOption || m.instructions ? <><br /><span className="mc-sub">{m.mealOption || m.instructions}</span></> : null}</td>
                      <td>{m.duration || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
