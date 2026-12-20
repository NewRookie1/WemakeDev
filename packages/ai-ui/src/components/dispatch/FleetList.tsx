"use client";

// FleetList — one card per unit: callsign/type/status chips, speed, ETA and a
// route progress bar. `loading` before the first snapshot arrives.

import { Ambulance, Siren, Timer } from "lucide-react";
import { STATUS_META, type AmbulanceUnit, type Incident } from "./types";

export interface FleetListProps {
  ambulances: AmbulanceUnit[];
  incidents: Incident[];
  simSpeed: number | null;
  loading: boolean;
}

export default function FleetList({ ambulances, incidents, simSpeed, loading }: FleetListProps) {
  return (
    <div className="ai-panel ai-list" style={{ marginTop: 14 }}>
      <div className="ai-row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: 0 }}>
          <Ambulance size={18} aria-hidden="true" />
          Fleet <span className="ai-kv">({ambulances.length} units)</span>
        </h3>
        <span className="ai-kv">
          <Timer size={12} aria-hidden="true" style={{ verticalAlign: -2 }} /> {simSpeed ?? "—"}× sim
        </span>
      </div>

      {loading && <p className="ai-muted">Waiting for fleet data…</p>}
      {!loading && ambulances.length === 0 && (
        <p className="d-empty-lg">No ambulances seeded.</p>
      )}

      {ambulances.map((a) => {
        const meta = STATUS_META[a.status];
        const assigned = a.incidentId ? incidents.find((i) => i.id === a.incidentId) : null;
        return (
          <div key={a.id} className="d-amb-card">
            <div className="d-amb-head">
              <span className="d-chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
                <span className="d-dot" style={{ background: meta.color }} />
                {a.callsign}
              </span>
              <span className="d-chip">{a.type}</span>
              <span className="d-chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
                {meta.label}
              </span>
              {a.inTraffic && (
                <span className="d-chip" style={{ color: "#d97706", borderColor: "#fcd34d" }}>
                  traffic
                </span>
              )}
              <span className="d-eta" style={{ marginLeft: "auto" }}>
                {a.etaMin != null ? `ETA ${a.etaMin} min` : ""}
              </span>
            </div>

            <div className="d-amb-meta">
              <span>{a.speedKmh} km/h</span>
              {assigned && (
                <span>
                  <Siren size={12} aria-hidden="true" style={{ verticalAlign: -2 }} /> {assigned.id}
                </span>
              )}
              {a.h3Cell && <span>cell {a.h3Cell}</span>}
            </div>

            {a.routeProgress != null && (
              <div className="d-prog" title={`${Math.round(a.routeProgress * 100)}% of route`}>
                <span
                  className="d-prog-fill"
                  style={{
                    width: `${Math.max(3, Math.round(a.routeProgress * 100))}%`,
                    background: meta.color,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
