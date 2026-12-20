"use client";

import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRef } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import UserLocationMarker from "./UserLocationMarker";
import { formatKm } from "../../lib/distance";
import { TYPE_META, type HealthcareResult } from "../../lib/healthcare";

export interface SearchedPlacePin {
  lat: number;
  lon: number;
  label: string;
}

const PIN_SVG: Record<string, { bg: string; glyph: string }> = {
  hospital: {
    bg: "#dc2626",
    glyph: '<path d="M13 4h-2v5H6v2h5v5h2v-5h5V9h-5z" fill="#fff"/>',
  },
  clinic: {
    bg: "#2563eb",
    glyph:
      '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="#fff"/>',
  },
  pharmacy: {
    bg: "#16a34a",
    glyph:
      '<path d="M10.5 3.5 3.5 10.5a2.1 2.1 0 0 0 3 3l7-7a2.1 2.1 0 0 0-3-3zM14 6l4 4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  },
  blood: {
    bg: "#991b1b",
    glyph:
      '<path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12z" fill="#fff"/>',
  },
};

function pinIcon(type: string, selected: boolean): L.DivIcon {
  const pin = PIN_SVG[type] ?? PIN_SVG.hospital;
  return L.divIcon({
    className: "",
    html: `<div style="background:${pin.bg};width:34px;height:34px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);${selected ? "outline:3px solid #0f172a;" : ""}display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="18" height="18" style="transform:rotate(45deg)">${pin.glyph}</svg></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 32],
    popupAnchor: [0, -30],
  });
}

const searchPinIcon = L.divIcon({
  className: "",
  html: `<div style="background:#0f172a;width:30px;height:30px;border-radius:9999px;border:2.5px solid #38bdf8;box-shadow:0 2px 8px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:800;">★</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -16],
});

const simPinIcon = L.divIcon({
  className: "",
  html: `<div style="background:#f59e0b;width:30px;height:30px;border-radius:9999px;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;color:#0f172a;font-size:13px;font-weight:800;">🚑</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -16],
});

function Recenter({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  const prevKeyRef = useRef<string>("");
  useEffect(() => {
    const key = `${lat.toFixed(5)},${lon.toFixed(5)}`;
    if (key === prevKeyRef.current) return;
    prevKeyRef.current = key;
    map.setView([lat, lon], Math.max(map.getZoom(), 13));
  }, [lat, lon, map]);
  return null;
}

/** Frame the whole drawn route in view whenever a new route arrives. */
function FitRoute({ routeCoords }: { routeCoords: number[][] | null }) {
  const map = useMap();
  const prevSigRef = useRef<string>("");
  useEffect(() => {
    if (!routeCoords || routeCoords.length < 2) {
      prevSigRef.current = "";
      return;
    }
    const first = routeCoords[0];
    const last = routeCoords[routeCoords.length - 1];
    const sig = `${routeCoords.length}:${first[0]?.toFixed(4)},${first[1]?.toFixed(4)}->${last[0]?.toFixed(4)},${last[1]?.toFixed(4)}`;
    if (prevSigRef.current === sig) return;
    prevSigRef.current = sig;
    const bounds = L.latLngBounds(
      routeCoords.map(([lon, lat]) => [lat, lon] as [number, number]),
    );
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [36, 36] });
  }, [routeCoords, map]);
  return null;
}

function MapClickHandler({ onMapClick }: { onMapClick: () => void }) {
  useMapEvents({ click: onMapClick });
  return null;
}

export default function HealthcareMap({
  userLat,
  userLon,
  accuracyM,
  searchLocation,
  results,
  selectedId,
  onSelect,
  onMapClick,
  routeCoords,
  simCoord,
  simLabel,
}: {
  userLat: number;
  userLon: number;
  accuracyM?: number | null;
  searchLocation?: SearchedPlacePin | null;
  results: HealthcareResult[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMapClick: () => void;
  routeCoords: number[][] | null;
  simCoord?: [number, number] | null;
  simLabel?: string;
}) {
  const focusLat = searchLocation ? searchLocation.lat : userLat;
  const focusLon = searchLocation ? searchLocation.lon : userLon;

  return (
    <MapContainer
      center={[focusLat, focusLon]}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      attributionControl={false}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <MapClickHandler onMapClick={onMapClick} />
      <Recenter lat={focusLat} lon={focusLon} />
      <FitRoute routeCoords={routeCoords} />
      <UserLocationMarker lat={userLat} lon={userLon} accuracyM={accuracyM} />

      {searchLocation && (
        <Marker
          position={[searchLocation.lat, searchLocation.lon]}
          icon={searchPinIcon}
        >
          <Popup>
            <strong>Searched location</strong>
            <br />
            {searchLocation.label}
          </Popup>
        </Marker>
      )}

      {routeCoords && routeCoords.length > 1 && (
        <Polyline
          positions={routeCoords.map(
            ([lon, lat]) => [lat, lon] as [number, number],
          )}
          pathOptions={{ color: "#2563eb", weight: 5, opacity: 0.85 }}
        />
      )}

      {simCoord && (
        <Marker position={simCoord} icon={simPinIcon}>
          <Popup>{simLabel || "Simulated route preview"}</Popup>
        </Marker>
      )}

      {results.map((f) => (
        <Marker
          key={f.id}
          position={[f.latitude, f.longitude]}
          icon={pinIcon(f.type, f.id === selectedId)}
          eventHandlers={{ click: () => onSelect(f.id) }}
        >
          <Popup>
            <div style={{ minWidth: 160 }}>
              <strong>{f.name}</strong>
              <br />
              <span style={{ color: TYPE_META[f.type].color, fontWeight: 700 }}>
                {TYPE_META[f.type].label}
              </span>{" "}
              · {formatKm(f.distanceKm)}
              {f.emergency === true && (
                <>
                  <br />
                  <span style={{ color: "#dc2626", fontWeight: 700 }}>
                    Emergency available
                  </span>
                </>
              )}
              <br />
              <button
                onClick={() => onSelect(f.id)}
                style={{
                  marginTop: 6,
                  background: "#0f172a",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                View Details
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
