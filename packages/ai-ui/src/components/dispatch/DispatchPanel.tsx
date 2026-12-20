"use client";

// DispatchPanel — shell for the ambulance dispatch console: page header +
// connection status, stat tiles, compact top SOS bar, full-width map with
// collapsible Fleet/Traffic index, lower operations grid, and toast.

import { useEffect, useRef, useState } from "react";
import { CircleAlert, Siren } from "lucide-react";
import "../../dispatch.css";
import DispatchMap from "./DispatchMap";
import EventLog from "./EventLog";
import FleetList from "./FleetList";
import IncidentList from "./IncidentList";
import SosForm from "./SosForm";
import TrafficPanel from "./TrafficPanel";
import { useDispatch } from "./useDispatch";
import { detectLocationOnce } from "@swasthara/core/ai-engine";
import type { AmbulanceUnit, Pickup } from "./types";

const EMPTY_PICKUP: Pickup = { lat: "", lng: "" };

export default function DispatchPanel() {
  const d = useDispatch();
  const [pickup, setPickup] = useState<Pickup>(EMPTY_PICKUP);
  const [pickingFromSos, setPickingFromSos] = useState(false);
  const [manualFocus, setManualFocus] = useState<{
    lat: number;
    lng: number;
    zoom: number;
  } | null>(null);
  /** Incident id passed by chat (?incident=INC-001) — selected once loaded. */
  const [arrivedFrom, setArrivedFrom] = useState<string | null>(null);
  const pickupTouched = useRef(false);

  const sosRef = useRef<HTMLDivElement | null>(null);
  const mapWrapRef = useRef<HTMLDivElement | null>(null);

  // Seed the pickup from the shared GPS fix so the console starts on the
  // patient's real position instead of empty fields / the demo city.
  useEffect(() => {
    detectLocationOnce().then((fix) => {
      if (pickupTouched.current) return;
      setPickup({ lat: fix.lat.toFixed(6), lng: fix.lng.toFixed(6) });
    });
  }, []);

  // Arriving from chat: focus the incident that raised us here.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("incident");
    if (id) setArrivedFrom(id);
  }, []);

  useEffect(() => {
    if (!arrivedFrom) return;
    if (d.incidents.some((i) => i.id === arrivedFrom)) {
      d.toggleSelect(arrivedFrom);
      setArrivedFrom(null);
    }
  }, [arrivedFrom, d.incidents, d.toggleSelect]);

  const handleJumpToMap = () => {
    setPickingFromSos(true);
    mapWrapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handlePick = (lat: number, lng: number) => {
    pickupTouched.current = true;
    setPickup({ lat: String(lat), lng: String(lng) });
    if (pickingFromSos) {
      setPickingFromSos(false);
      sosRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePickupChange = (next: Pickup) => {
    pickupTouched.current = true;
    setPickup(next);
  };

  const handleFocusAmbulance = (amb: AmbulanceUnit) => {
    setManualFocus({ lat: amb.lat, lng: amb.lng, zoom: 15 });
    if (amb.incidentId && d.selected !== amb.incidentId) {
      d.toggleSelect(amb.incidentId);
    }
  };

  const loading = d.snap === null;

  return (
    <div>
      <div className="ai-hdr">
        <h1
          className="d-title"
          style={{ display: "inline-flex", alignItems: "center", gap: 10 }}
        >
          <Siren size={26} aria-hidden="true" style={{ color: "#dc2626" }} />
          Ambulance Dispatch
        </h1>
        <p>
          Live fleet simulation · {d.city.name} · {d.snap?.simSpeed ?? "—"}×
          clock ·{" "}
          <span
            style={{
              color: d.connected
                ? "#0d9488"
                : d.offline
                  ? "#b45309"
                  : "#64748b",
              fontWeight: 700,
            }}
          >
            {d.statusChip}
          </span>{" "}
          {d.offline && "(reconnecting…)"}
        </p>
      </div>

      {d.offline && (
        <div className="d-offline-banner" role="status">
          <CircleAlert size={16} aria-hidden="true" />
          Dispatch service unavailable — retrying automatically.
          <button
            className="ai-btn ai-btn-ghost"
            style={{ marginLeft: "auto" }}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="d-stats">
        <div className={`d-stat ${d.connected ? "d-stat-live" : "ghost"}`}>
          <span className="d-stat-num">{d.connected ? "LIVE" : "—"}</span>
          <span className="d-stat-lbl">Link</span>
        </div>
        <div className="d-stat d-stat-avail">
          <span className="d-stat-num">{loading ? "—" : d.available}</span>
          <span className="d-stat-lbl">Available</span>
        </div>
        <div className="d-stat d-stat-busy">
          <span className="d-stat-num">{loading ? "—" : d.busy}</span>
          <span className="d-stat-lbl">On duty</span>
        </div>
        <div className="d-stat">
          <span className="d-stat-num">
            {loading ? "—" : d.openIncidents.length}
          </span>
          <span className="d-stat-lbl">Open calls</span>
        </div>
        <div className="d-stat">
          <span className="d-stat-num">
            {loading
              ? "—"
              : (d.snap?.trafficZones ?? []).filter((z) => z.active).length}
          </span>
          <span className="d-stat-lbl">Jam zones</span>
        </div>
      </div>

      {/* ── top: Raise SOS bar with Jump to map shortcut ──────────────── */}
      <div ref={sosRef}>
        <SosForm
          pickup={pickup}
          onChangePickup={handlePickupChange}
          city={d.city}
          sending={d.sending}
          onDispatch={d.raiseSos}
          onJumpToMap={handleJumpToMap}
        />
      </div>

      {/* ── middle: full-width map with collapsible Fleet/Traffic index ── */}
      <div className="d-section-gap">
        <DispatchMap
          city={d.city}
          trafficZones={d.snap?.trafficZones ?? []}
          hospitals={d.snap?.hospitals ?? []}
          ambulances={d.ambulances}
          incidents={d.openIncidents}
          routes={d.flatRoutes}
          focusTarget={manualFocus ?? d.focusTarget}
          selectedId={d.selected}
          onSelect={(id) => {
            setManualFocus(null);
            d.toggleSelect(id);
          }}
          onPick={handlePick}
          onToggleZone={d.toggleZone}
          onFocusAmbulance={handleFocusAmbulance}
          picking={pickingFromSos}
          wrapRef={mapWrapRef}
        />
      </div>

      {/* ── bottom: preserved operations grid ─────────────────────────── */}
      <div className="d-layout">
        <div>
          <IncidentList
            incidents={d.incidents}
            ambulances={d.ambulances}
            selectedId={d.selected}
            onSelect={(id) => {
              setManualFocus(null);
              d.toggleSelect(id);
            }}
            loading={loading}
          />
          <TrafficPanel
            zones={d.snap?.trafficZones ?? []}
            loading={loading}
            resetting={d.resetting}
            onToggle={d.toggleZone}
            onReset={d.resetSim}
          />
        </div>

        <div>
          <FleetList
            ambulances={d.ambulances}
            incidents={d.incidents}
            simSpeed={d.snap?.simSpeed ?? null}
            loading={loading}
          />
          <EventLog logs={d.logs} />
        </div>
      </div>

      {d.toast && (
        <div className="ai-toast" role="status" aria-live="polite">
          {d.toast}
        </div>
      )}
    </div>
  );
}
