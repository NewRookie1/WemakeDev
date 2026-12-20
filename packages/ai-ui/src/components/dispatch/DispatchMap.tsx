"use client";

// DispatchMap — react-leaflet view of the simulation: fleet, open incidents,
// receiving hospitals, jam zones and the active OSRM route polylines.
// Tap anywhere to set the SOS pickup point.

import { useEffect, useRef, useState, type RefObject } from "react";
import "leaflet/dist/leaflet.css";
import { ChevronDown, ChevronUp, Layers } from "lucide-react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  Rectangle,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { ambIcon, hospIcon, incIcon } from "./markers";
import {
  INC_STEPS,
  SEV_META,
  STATUS_META,
  type AmbulanceUnit,
  type Hospital,
  type Incident,
  type RouteLeg,
  type TrafficZone,
} from "./types";

interface FocusPoint {
  lat: number;
  lng: number;
  zoom: number;
}

export interface DispatchMapProps {
  city: { lat: number; lng: number };
  trafficZones: TrafficZone[];
  hospitals: Hospital[];
  ambulances: AmbulanceUnit[];
  incidents: Incident[]; // open calls only
  routes: RouteLeg[];
  focusTarget: FocusPoint | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPick: (lat: number, lng: number) => void;
  onToggleZone?: (zone: TrafficZone) => void;
  onFocusAmbulance?: (amb: AmbulanceUnit) => void;
  picking?: boolean;
  wrapRef?: RefObject<HTMLDivElement | null>;
}

/** Tap-to-pick: writes the SOS pickup coordinates from a map click. */
function MapClickPicker({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(
        Math.round(e.latlng.lat * 1e6) / 1e6,
        Math.round(e.latlng.lng * 1e6) / 1e6,
      );
    },
  });
  return null;
}

/** Centre the map on the simulated city once (first snapshot may arrive late). */
function CityView({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    map.setView([lat, lng], 13);
  }, [lat, lng, map]);
  return null;
}

/** Fly to the selected incident — once per target, so live snapshot refreshes
 *  never steal the view back from a user who has started panning. */
function FocusTarget({ target }: { target: FocusPoint | null }) {
  const map = useMap();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!target) return;
    const key = `${target.lat},${target.lng},${target.zoom}`;
    if (last.current === key) return;
    last.current = key;
    map.flyTo([target.lat, target.lng], target.zoom, { duration: 0.6 });
  }, [target, map]);
  return null;
}

/** Recalculate Leaflet bounds when container width/layout shifts. */
function MapResizeHandler({
  wrapRef,
}: {
  wrapRef?: RefObject<HTMLDivElement | null>;
}) {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 120);
    const el = wrapRef?.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return () => window.clearTimeout(timer);
    }
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(el);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [map, wrapRef]);
  return null;
}

const LEGEND: {
  color: string;
  label: string;
  square?: boolean;
  dim?: boolean;
}[] = [
  { color: "#0d9488", label: "Available" },
  { color: "#d97706", label: "En route" },
  { color: "#dc2626", label: "At scene" },
  { color: "#2563eb", label: "To hospital" },
  { color: "#7c3aed", label: "At hospital" },
  { color: "#dc2626", label: "SOS", square: true },
  { color: "#d97706", label: "Jam zone", dim: true },
];

export default function DispatchMap({
  city,
  trafficZones,
  hospitals,
  ambulances,
  incidents,
  routes,
  focusTarget,
  selectedId,
  onSelect,
  onPick,
  onToggleZone,
  onFocusAmbulance,
  picking = false,
  wrapRef: externalWrapRef,
}: DispatchMapProps) {
  const [indexOpen, setIndexOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"fleet" | "traffic">("fleet");
  const localWrapRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = externalWrapRef ?? localWrapRef;
  const activeJams = trafficZones.filter((z) => z.active).length;

  return (
    <div>
      <div
        ref={wrapRef}
        className={`d-map-wrap ${picking ? "is-picking" : ""}`}
      >
        <div
          className="d-map-index"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="d-map-index-toggle"
            aria-expanded={indexOpen}
            onClick={() => setIndexOpen((prev) => !prev)}
          >
            <Layers size={14} aria-hidden="true" style={{ color: "#0d9488" }} />
            <span>
              Index · {ambulances.length} fleet · {activeJams} jam
            </span>
            {indexOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {indexOpen && (
            <div className="d-map-index-panel">
              <div className="d-map-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "fleet"}
                  className={`d-map-tab ${activeTab === "fleet" ? "active" : ""}`}
                  onClick={() => setActiveTab("fleet")}
                >
                  Fleet ({ambulances.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "traffic"}
                  className={`d-map-tab ${activeTab === "traffic" ? "active" : ""}`}
                  onClick={() => setActiveTab("traffic")}
                >
                  Traffic ({trafficZones.length})
                </button>
              </div>

              {activeTab === "fleet" ? (
                <div className="d-map-index-list">
                  {ambulances.length === 0 && (
                    <span className="ai-muted">No fleet units available.</span>
                  )}
                  {ambulances.map((a) => {
                    const meta = STATUS_META[a.status];
                    return (
                      <button
                        key={a.id}
                        type="button"
                        className="d-map-index-item"
                        onClick={() => onFocusAmbulance?.(a)}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            fontWeight: 700,
                          }}
                        >
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: meta.color,
                              flex: "none",
                            }}
                          />
                          {a.callsign} · {a.type}
                        </span>
                        <span
                          style={{
                            color: meta.color,
                            fontWeight: 700,
                            fontSize: ".7rem",
                          }}
                        >
                          {a.etaMin != null ? `${a.etaMin}m` : meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="d-map-index-list">
                  {trafficZones.length === 0 && (
                    <span className="ai-muted">
                      No traffic zones configured.
                    </span>
                  )}
                  {trafficZones.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      className="d-map-index-item"
                      onClick={() => onToggleZone?.(z)}
                      title={`Speed ×${z.speedFactor} when active`}
                    >
                      <span style={{ fontWeight: 700 }}>
                        {z.active ? "🚗 " : "✓ "}
                        {z.name}
                      </span>
                      <span
                        style={{
                          color: z.active ? "#d97706" : "#0f766e",
                          fontWeight: 700,
                          fontSize: ".7rem",
                        }}
                      >
                        {z.active ? "JAM" : "CLEAR"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <MapContainer
          center={[city.lat, city.lng]}
          zoom={13}
          className="d-map"
          scrollWheelZoom
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <CityView lat={city.lat} lng={city.lng} />
          <FocusTarget target={focusTarget} />
          <MapClickPicker onPick={onPick} />
          <MapResizeHandler wrapRef={wrapRef} />

          {trafficZones.map((z) => (
            <Rectangle
              key={z.id}
              bounds={[
                [z.bbox.minLat, z.bbox.minLng],
                [z.bbox.maxLat, z.bbox.maxLng],
              ]}
              pathOptions={{
                color: z.active ? "#d97706" : "#94a3b8",
                weight: 2,
                opacity: z.active ? 0.9 : 0.5,
                fillOpacity: z.active ? 0.14 : 0.05,
                dashArray: z.active ? undefined : "6 6",
              }}
            />
          ))}

          {hospitals.map((h) => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={hospIcon()}>
              <Popup>
                <div style={{ minWidth: 150 }}>
                  <strong style={{ fontSize: 13 }}>{h.name}</strong>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    Receiving hospital
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {incidents.map((i) => (
            <Marker
              key={i.id}
              position={[i.lat, i.lng]}
              icon={incIcon(i.severity, i.id === selectedId)}
              eventHandlers={{ click: () => onSelect(i.id) }}
            >
              <Popup>
                <div style={{ minWidth: 170 }}>
                  <strong style={{ fontSize: 13 }}>{i.id}</strong>{" "}
                  <span
                    style={{
                      fontSize: 12,
                      color: SEV_META[i.severity].color,
                      fontWeight: 700,
                    }}
                  >
                    {SEV_META[i.severity].label}
                  </span>
                  <div style={{ fontSize: 12, color: "#475569" }}>
                    {i.patientName || "Unnamed patient"}
                    {i.condition ? ` · ${i.condition}` : ""}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {INC_STEPS.find((s) => s.key === i.status)?.label}
                    {i.etaMin != null ? ` · ETA ${i.etaMin} min` : ""}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {routes.map((r) => (
            <Polyline
              key={`${r.incidentId}-${r.leg}`}
              positions={r.coords}
              pathOptions={{
                color: r.leg === 1 ? "#0d9488" : "#2563eb",
                weight: 5,
                opacity: 0.85,
              }}
            />
          ))}

          {ambulances.map((a) => (
            <Marker
              key={a.id}
              position={[a.lat, a.lng]}
              icon={ambIcon(a.status)}
            >
              <Popup>
                <div style={{ minWidth: 170 }}>
                  <strong style={{ fontSize: 13 }}>{a.callsign}</strong>{" "}
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    {a.type}
                  </span>
                  <div
                    style={{
                      fontSize: 12,
                      color: STATUS_META[a.status].color,
                      fontWeight: 700,
                    }}
                  >
                    {STATUS_META[a.status].label}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {a.speedKmh} km/h{a.inTraffic ? " · in traffic" : ""}
                    {a.etaMin != null ? ` · ETA ${a.etaMin} min` : ""}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="d-legend">
        {LEGEND.map((l) => (
          <span key={l.label}>
            <i
              style={{
                background: l.color,
                borderRadius: l.square ? "2px" : undefined,
                opacity: l.dim ? 0.55 : undefined,
              }}
            />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}
