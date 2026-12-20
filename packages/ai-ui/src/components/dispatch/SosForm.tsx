"use client";

// SosForm — severity picker + patient details + pickup point, submitted to
// the dispatch server. Owns its field state; `onDispatch` does the POST and
// reports success so the form can clear itself.

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  CircleAlert,
  Clock,
  LocateFixed,
  Send,
  Siren,
} from "lucide-react";
import { detectLocationOnce } from "@swasthara/core/ai-engine";
import { SEV_META, type Pickup, type Severity } from "./types";

export interface SosFormProps {
  pickup: Pickup;
  onChangePickup: (pickup: Pickup) => void;
  city: { lat: number; lng: number };
  sending: boolean;
  /** Validate + POST the SOS; resolve true when the incident was created. */
  onDispatch: (input: {
    lat: string;
    lng: string;
    severity: Severity;
    patientName: string;
    condition: string;
  }) => Promise<boolean>;
  onJumpToMap?: () => void;
}

const SEVERITIES: Severity[] = ["critical", "high", "moderate"];

export default function SosForm({
  pickup,
  onChangePickup,
  city,
  sending,
  onDispatch,
  onJumpToMap,
}: SosFormProps) {
  const [severity, setSeverity] = useState<Severity>("critical");
  const [patientName, setPatientName] = useState("");
  const [condition, setCondition] = useState("");
  const [locating, setLocating] = useState(false);

  /** Fill the pickup from the shared GPS fix (one resolve for the whole app). */
  async function useMyLocation() {
    setLocating(true);
    try {
      const fix = await detectLocationOnce();
      onChangePickup({
        lat: fix.lat.toFixed(6),
        lng: fix.lng.toFixed(6),
      });
    } finally {
      setLocating(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const created = await onDispatch({
      lat: pickup.lat,
      lng: pickup.lng,
      severity,
      patientName,
      condition,
    });
    if (created) {
      setPatientName("");
      setCondition("");
    }
  }

  return (
    <form className="ai-panel" onSubmit={submit}>
      <div
        className="ai-row"
        style={{ justifyContent: "space-between", marginBottom: 4 }}
      >
        <h3
          style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}
        >
          <Siren size={18} aria-hidden="true" style={{ color: "#dc2626" }} />
          Raise SOS
        </h3>
        {onJumpToMap && (
          <button
            className="ai-btn ai-btn-ghost"
            type="button"
            onClick={onJumpToMap}
          >
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowDown size={15} aria-hidden="true" />
              Jump to map
            </span>
          </button>
        )}
      </div>
      <p className="ai-muted" style={{ marginTop: 0 }}>
        Use your current location, or tap the map for the pickup point, then
        dispatch.
      </p>

      <div className="d-sev-row" style={{ margin: "10px 0 12px" }}>
        {SEVERITIES.map((s) => (
          <button
            key={s}
            type="button"
            className={`d-sev-card d-sev-${s} ${severity === s ? "on" : ""}`}
            aria-pressed={severity === s}
            onClick={() => setSeverity(s)}
          >
            {severity === s && <span className="d-sev-check">✓</span>}
            <span className="d-sev-info" style={{ color: SEV_META[s].color }}>
              {s === "critical" ? (
                <CircleAlert size={14} aria-hidden="true" />
              ) : (
                <Clock size={14} aria-hidden="true" />
              )}
              {SEV_META[s].label.toUpperCase()}
            </span>
            <span className="d-sev-desc">{SEV_META[s].desc}</span>
          </button>
        ))}
      </div>

      <div className="d-form">
        <div>
          <label className="ai-label" htmlFor="d-patient">
            Patient
          </label>
          <input
            id="d-patient"
            className="ai-input"
            placeholder="Name (optional)"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
          />
        </div>
        <div>
          <label className="ai-label" htmlFor="d-condition">
            Condition
          </label>
          <input
            id="d-condition"
            className="ai-input"
            placeholder="e.g. road accident"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          />
        </div>
        <div>
          <label className="ai-label" htmlFor="d-lat">
            Latitude
          </label>
          <input
            id="d-lat"
            className="ai-input"
            inputMode="decimal"
            placeholder="19.0760"
            value={pickup.lat}
            onChange={(e) => onChangePickup({ ...pickup, lat: e.target.value })}
          />
        </div>
        <div>
          <label className="ai-label" htmlFor="d-lng">
            Longitude
          </label>
          <input
            id="d-lng"
            className="ai-input"
            inputMode="decimal"
            placeholder="72.8777"
            value={pickup.lng}
            onChange={(e) => onChangePickup({ ...pickup, lng: e.target.value })}
          />
        </div>
      </div>

      <div className="ai-row" style={{ marginTop: 12 }}>
        <button className="ai-btn" type="submit" disabled={sending}>
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Send size={16} aria-hidden="true" />
            {sending ? "Dispatching…" : "Dispatch ambulance"}
          </span>
        </button>
        <button
          className="ai-btn"
          type="button"
          onClick={() => void useMyLocation()}
          disabled={locating}
        >
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <LocateFixed size={16} aria-hidden="true" />
            {locating ? "Locating…" : "My location"}
          </span>
        </button>
        <button
          className="ai-btn ai-btn-ghost"
          type="button"
          onClick={() =>
            onChangePickup({ lat: String(city.lat), lng: String(city.lng) })
          }
        >
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <LocateFixed size={16} aria-hidden="true" />
            City centre
          </span>
        </button>
        <span className="ai-kv">Tap the map to set the pickup point</span>
      </div>
    </form>
  );
}
