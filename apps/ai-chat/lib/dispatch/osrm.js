// OSRM client (free public demo server by default; override with
// OSRM_BASE_URL to point at a self-hosted instance). Every call has a
// timeout and a straight-line fallback so the prototype keeps working
// even if the demo server is down.

import { config } from "./config.js";
import { haversineM, routeMetrics } from "./geo.js";

async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort("osrm-timeout"), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const FALLBACK_SPEED_KMH = 30;

/** Straight-line route used when OSRM is unreachable (still driveable). */
function straightRoute(from, to) {
  const coords = [
    [from.lat, from.lng],
    [to.lat, to.lng],
  ];
  const { totalM } = routeMetrics(coords);
  return {
    coords,
    distanceM: totalM,
    durationSec: totalM / ((FALLBACK_SPEED_KMH * 1000) / 3600),
    source: "straight-line-fallback",
  };
}

/**
 * Driving route from→to.
 * Returns { coords: [[lat,lng],…], distanceM, durationSec, source }.
 * Never throws — falls back to a straight line.
 */
export async function routeBetween(from, to) {
  const url =
    `${config.osrmBaseUrl}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}` +
    `?overview=full&geometries=geojson`;
  try {
    const data = await fetchJson(url, 10000);
    const r = data?.routes?.[0];
    if (!r?.geometry?.coordinates) throw new Error("No OSRM route");
    // OSRM GeoJSON is [lng,lat]; flip to Leaflet [lat,lng].
    const coords = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    return {
      coords,
      distanceM: r.distance ?? routeMetrics(coords).totalM,
      durationSec: r.duration ?? 0,
      source: "osrm",
    };
  } catch {
    return straightRoute(from, to);
  }
}

/**
 * Travel durations (seconds) from one origin to many destinations via the
 * OSRM Table API. Returns number[] aligned with `dests` (null = no route).
 * Falls back to a haversine/30kmh estimate per destination on failure.
 */
export async function tableDurations(origin, dests) {
  if (dests.length === 0) return [];
  const coords = `${origin.lng},${origin.lat};` + dests.map((d) => `${d.lng},${d.lat}`).join(";");
  const destIdx = dests.map((_, i) => i + 1).join(";");
  const url = `${config.osrmBaseUrl}/table/v1/driving/${coords}?sources=0&destinations=${destIdx}&annotations=duration`;
  try {
    const data = await fetchJson(url, 10000);
    const row = data?.durations?.[0];
    if (!Array.isArray(row)) throw new Error("Bad OSRM table");
    return dests.map((_, i) => (typeof row[i] === "number" ? row[i] : null));
  } catch {
    return dests.map((d) => {
      const m = haversineM(origin.lat, origin.lng, d.lat, d.lng);
      return m / ((FALLBACK_SPEED_KMH * 1000) / 3600);
    });
  }
}
