"use client";

// TrafficPanel — toggle the simulated jam zones and reset the whole run.

import { MapPin, RefreshCw } from "lucide-react";
import type { TrafficZone } from "./types";

export interface TrafficPanelProps {
  zones: TrafficZone[];
  loading: boolean;
  resetting: boolean;
  onToggle: (zone: TrafficZone) => void;
  onReset: () => void;
}

export default function TrafficPanel({ zones, loading, resetting, onToggle, onReset }: TrafficPanelProps) {
  return (
    <div className="ai-panel" style={{ marginTop: 14 }}>
      <div className="ai-row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: 0 }}>
          <MapPin size={18} aria-hidden="true" />
          Traffic zones
        </h3>
        <button className="ai-btn ai-btn-ghost" onClick={onReset} disabled={resetting}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <RefreshCw size={16} aria-hidden="true" />
            {resetting ? "Resetting…" : "Reset simulation"}
          </span>
        </button>
      </div>

      <div className="ai-row" style={{ marginTop: 10 }}>
        {zones.map((z) => (
          <button
            key={z.id}
            className={`ai-btn ai-chip ${z.active ? "" : "ai-btn-ghost"}`}
            aria-pressed={z.active}
            onClick={() => onToggle(z)}
            title={`Speed ×${z.speedFactor} when active`}
          >
            {z.active ? "🚗 " : "✓ "}
            {z.name}
          </button>
        ))}
        {!loading && zones.length === 0 && <span className="ai-muted">No traffic data yet.</span>}
        {loading && <span className="ai-muted">Waiting for traffic data…</span>}
      </div>
    </div>
  );
}
