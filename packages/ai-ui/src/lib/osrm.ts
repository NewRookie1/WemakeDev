// The public demo server goes down often; point OSRM_BASE_URL at a
// self-hosted instance (or a dead host, to exercise the fallback) instead.
const OSRM_BASE =
  (typeof process !== "undefined" && process.env.OSRM_BASE_URL) ||
  "https://router.project-osrm.org";

export interface OsrmRoute {
  roadKm: number;
  etaMin: number;
  geometry: { type: string; coordinates: number[][] };
  /** True when the numbers come from the straight-line fallback (OSRM down). */
  estimated?: boolean;
}

// ── straight-line fallback (the public demo server goes down often) ─────────
const ROAD_FACTOR = 1.3;
const AVG_SPEED_KMH = 30;
const R_EARTH_KM = 6371;

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_EARTH_KM * Math.asin(Math.min(1, Math.sqrt(s)));
}

/**
 * Plausible driving estimate without OSRM: straight-line distance × road
 * factor, driven at an urban average speed. Geometry is a two-point line so
 * callers keep working unchanged; `estimated: true` lets the UI say so.
 */
export function straightEstimate(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number
): OsrmRoute {
  const km = haversineKm(fromLat, fromLon, toLat, toLon) * ROAD_FACTOR;
  return {
    roadKm: Math.round(km * 100) / 100,
    etaMin: Math.round(((km / AVG_SPEED_KMH) * 60) * 10) / 10,
    geometry: { type: "LineString", coordinates: [[fromLon, fromLat], [toLon, toLat]] },
    estimated: true,
  };
}

/** Driving route between two points (OSRM demo server — free for prototypes).
 *  Falls back to a straight-line estimate when the demo server is unreachable
 *  so the map keeps drawing a path instead of erroring out. */
export async function fetchOsrmRoute(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  signal?: AbortSignal
): Promise<OsrmRoute> {
  try {
    const url =
      `${OSRM_BASE}/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    const data = (await res.json()) as {
      routes?: Array<{ distance?: number; duration?: number; geometry?: { coordinates: number[][] } }>;
    };
    const r = data.routes?.[0];
    if (!r?.geometry) throw new Error("No route found");
    return {
      roadKm: (r.distance ?? 0) / 1000,
      etaMin: (r.duration ?? 0) / 60,
      geometry: { type: "LineString", coordinates: r.geometry.coordinates },
    };
  } catch (err) {
    if (signal?.aborted) throw err;
    return straightEstimate(fromLat, fromLon, toLat, toLon);
  }
}

/**
 * Batch travel durations via the OSRM table API (1 source → N destinations).
 * Returns durations in minutes, `null` per destination when unavailable.
 */
export async function fetchOsrmTable(
  fromLat: number,
  fromLon: number,
  dests: Array<{ latitude: number; longitude: number }>,
  signal?: AbortSignal
): Promise<Array<number | null>> {
  if (dests.length === 0) return [];
  const straight = () =>
    dests.map((d) => straightEstimate(fromLat, fromLon, d.latitude, d.longitude).etaMin);
  try {
    const coords =
      `${fromLon},${fromLat};` +
      dests.map((d) => `${d.longitude},${d.latitude}`).join(";");
    const destIdx = dests.map((_, i) => i + 1).join(";");
    const url = `${OSRM_BASE}/table/v1/driving/${coords}?sources=0&destinations=${destIdx}&annotations=duration`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`OSRM table HTTP ${res.status}`);
    const data = (await res.json()) as { durations?: Array<Array<number | null>> };
    const row = data.durations?.[0] ?? [];
    const out = dests.map((_, i) =>
      typeof row[i] === "number" ? (row[i] as number) / 60 : null
    );
    // OSRM answered but with holes → fill them from the estimate.
    if (out.some((v) => v == null)) {
      const est = straight();
      return out.map((v, i) => (v == null ? est[i] : v));
    }
    return out;
  } catch (err) {
    if (signal?.aborted) throw err;
    return straight();
  }
}
