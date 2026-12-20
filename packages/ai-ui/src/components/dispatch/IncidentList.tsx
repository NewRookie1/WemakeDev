"use client";

// IncidentList — every call, newest first. Click a card to expand its timeline
// and fly the map to it; the 4-step bar mirrors the server's status machine.

import { Ambulance, CircleCheck, Siren, UserRound } from "lucide-react";
import {
  INC_PILL,
  INC_STEPS,
  SEV_META,
  fmtTime,
  type AmbulanceUnit,
  type Incident,
} from "./types";

export interface IncidentListProps {
  incidents: Incident[];
  ambulances: AmbulanceUnit[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
}

export default function IncidentList({
  incidents,
  ambulances,
  selectedId,
  onSelect,
  loading,
}: IncidentListProps) {
  const openCount = incidents.filter((i) => i.status !== "completed").length;

  return (
    <div className="ai-panel ai-list">
      <div className="ai-row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: 0 }}>
          <Siren size={18} aria-hidden="true" />
          Incidents <span className="ai-kv">({openCount} open)</span>
        </h3>
      </div>

      {loading && <p className="ai-muted">Connecting to the dispatch server…</p>}
      {!loading && incidents.length === 0 && (
        <p className="d-empty-lg">
          No incidents yet.
          <br />
          Raise an SOS on the left to start the dispatch flow.
        </p>
      )}

      {incidents
        .slice()
        .reverse()
        .map((i) => {
          const stepIdx = INC_STEPS.findIndex((s) => s.key === i.status);
          const unit = ambulances.find((a) => a.id === i.assignedUnitId);
          const expanded = selectedId === i.id;
          return (
            <div
              key={i.id}
              className={`d-inc-card ${expanded ? "on" : ""}`}
              onClick={() => onSelect(i.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(i.id);
                }
              }}
            >
              <div className="d-inc-head">
                <span className={`d-pill ${SEV_META[i.severity].pill}`}>
                  {SEV_META[i.severity].label}
                </span>
                <span className={`d-pill ${INC_PILL[i.status]}`}>
                  {INC_STEPS.find((s) => s.key === i.status)?.label}
                </span>
                <span className="ai-kv" style={{ fontWeight: 700, color: "#0f172a" }}>
                  {i.id}
                </span>
                <span className="d-eta" style={{ marginLeft: "auto" }}>
                  {i.etaMin != null ? `ETA ${i.etaMin} min` : ""}
                </span>
              </div>

              <div className="d-inc-cond">
                <UserRound size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 5 }} />
                {i.patientName || "Unnamed patient"}
                {i.condition ? ` — ${i.condition}` : ""}
              </div>

              <div className="d-amb-meta">
                <span>
                  <Ambulance size={12} aria-hidden="true" style={{ verticalAlign: -2 }} />{" "}
                  {unit ? unit.callsign : i.assignedUnitId || "unassigned"}
                </span>
                {i.hospital && (
                  <span>
                    <CircleCheck size={12} aria-hidden="true" style={{ verticalAlign: -2 }} />{" "}
                    {i.hospital.name}
                  </span>
                )}
                {i.roadKm != null && <span>{i.roadKm} km</span>}
              </div>

              <div className="ai-steps" style={{ margin: "4px 0 2px" }}>
                {INC_STEPS.map((s, n) => (
                  <span key={s.key} className={`ai-step ${n <= stepIdx ? "on" : ""}`}>
                    {s.label}
                  </span>
                ))}
              </div>

              {expanded && i.timeline.length > 0 && (
                <ul className="d-tl">
                  {i.timeline.map((t, n) => (
                    <li key={`${t.ts}-${n}`} className="d-tl-item">
                      <span className="d-tl-dot" />
                      <span className="d-tl-body">
                        <span>{t.message}</span>
                        <span className="d-tl-time">{fmtTime(t.ts)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
    </div>
  );
}
