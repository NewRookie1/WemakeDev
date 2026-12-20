import { NextResponse } from "next/server";
import { cellToLatLng, gridDisk, latLngToCell } from "h3-js";
import {
  addressOf,
  buildOverpassQuery,
  classifyOsm,
  fetchOverpass,
  haversineKm,
  parseEmergency,
  type HealthcareResult,
  type NearbyResponse,
} from "@swasthara/ai-ui";

const MAX_RADIUS_M = 50000;
const DEFAULT_RADIUS_M = 10000;
const DEFAULT_H3_RES = 8;
const DEFAULT_H3_K = 2;

/** Server-side memo of Overpass answers. Healthcare POIs change slowly, and
 * every search previously hit 4 public mirrors from scratch on each mount.
 * Expired entries are kept (up to STALE_MAX_MS) so a mirror outage serves the
 * last snapshot instead of an error page. */
const CACHE_TTL_MS =
  (typeof process !== "undefined" && Number(process.env.NEARBY_CACHE_TTL_MS)) ||
  60 * 60 * 1000;
const STALE_MAX_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;
const resultCache = new Map<string, { at: number; body: NearbyResponse }>();

/** Footprints tried in order when a search comes back empty: ~3.5 km →
 * ~11 km → ~27 km → 50 km (MAX_RADIUS_M). Each step only runs when the
 * previous one *succeeded with zero results*, so a populated area never
 * pays for widening — and an empty answer is cheap (tiny query). This is
 * what stops "No facilities found" from forcing the user to increase the
 * range by hand, again and again. */
const EXPAND_LADDER = [
  { rings: 2, resolution: 8 },
  { rings: 4, resolution: 7 },
  { rings: 4, resolution: 6 },
  { rings: 4, resolution: 5 },
];

/** Nearest-first cap per response. The UI shows the closest 5 and filters
 * over what's loaded, but a 50 km query over a dense city returns thousands
 * of elements — unbounded that bloats the payload and the cache above. */
const MAX_RESULTS = 400;

/** Fresh snapshot only (within CACHE_TTL_MS) — the happy path. */
function cacheGet(key: string): NearbyResponse | null {
  const hit = resultCache.get(key);
  if (!hit) return null;
  return Date.now() - hit.at <= CACHE_TTL_MS ? hit.body : null;
}

/** Any snapshot younger than STALE_MAX_MS, fresh or not. */
function cacheAny(key: string): { at: number; body: NearbyResponse } | null {
  const hit = resultCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > STALE_MAX_MS) {
    resultCache.delete(key);
    return null;
  }
  return hit;
}

function cacheSet(key: string, body: NearbyResponse): void {
  if (resultCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = resultCache.keys().next().value;
    if (oldest !== undefined) resultCache.delete(oldest);
  }
  resultCache.set(key, { at: Date.now(), body });
}

function num(v: string | null): number | null {
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function honeycombFetchRadiusM(
  lat: number,
  lon: number,
  cells: string[],
  fallbackRadiusM: number,
): number {
  let maxKm = 0;
  for (const cell of cells) {
    const [cLat, cLon] = cellToLatLng(cell);
    const dKm = haversineKm(lat, lon, cLat, cLon);
    if (dKm > maxKm) maxKm = dKm;
  }
  // Add ~1.5 km buffer so facilities near outer hex edges/polygons are still returned by Overpass
  const computedM = Math.ceil((maxKm + 1.5) * 1000);
  const baseM = computedM > 0 ? computedM : fallbackRadiusM;
  return Math.min(Math.max(baseM, 1000), MAX_RADIUS_M);
}

/**
 * GET /api/nearby-healthcare?lat=LAT&lon=LON&radius=10000&k=2&res=8
 * Maps origin to an H3 cell, expands k honeycomb rings via gridDisk,
 * queries Overpass across the honeycomb footprint, filters facilities to
 * cells in the honeycomb, and returns normalized results nearest-first.
 *
 * When a search comes back empty the footprint widens automatically
 * (~3.5 → ~11 → ~27 → 50 km, see EXPAND_LADDER) until something is found
 * or the cap is reached; explicit k/res params disable the ladder.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = num(searchParams.get("lat"));
  const lon = num(searchParams.get("lon"));
  const rawRadius = num(searchParams.get("radius"));
  const rings = Math.min(
    Math.max(Math.trunc(num(searchParams.get("k")) ?? DEFAULT_H3_K), 0),
    8,
  );
  const resolution = Math.min(
    Math.max(Math.trunc(num(searchParams.get("res")) ?? DEFAULT_H3_RES), 4),
    11,
  );

  if (lat === null || lat < -90 || lat > 90) {
    return NextResponse.json(
      { success: false, message: "Invalid latitude (-90..90)." },
      { status: 400 },
    );
  }
  if (lon === null || lon < -180 || lon > 180) {
    return NextResponse.json(
      { success: false, message: "Invalid longitude (-180..180)." },
      { status: 400 },
    );
  }

  let radius = rawRadius ?? DEFAULT_RADIUS_M;
  if (!Number.isFinite(radius) || radius <= 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Radius must be a positive number of metres.",
      },
      { status: 400 },
    );
  }
  radius = Math.min(radius, MAX_RADIUS_M);

  // One footprint per loop pass. Explicit k/res from the caller = a single
  // shot at exactly that footprint; otherwise widen automatically when a
  // search comes back empty (a populated area answers step 1 and stops).
  const ladder =
    searchParams.get("k") !== null || searchParams.get("res") !== null
      ? [{ rings, resolution }]
      : EXPAND_LADDER;

  /** Run one search at a given H3 footprint.
   * `ok: false` = every mirror failed (caller decides stale vs 502). */
  const searchStep = async (
    stepRings: number,
    stepRes: number,
    perMirrorMs = 16000,
  ): Promise<{ ok: true; body: NearbyResponse } | { ok: false; key: string }> => {
    const originCell = latLngToCell(lat, lon, stepRes);
    const honeycombCells = gridDisk(originCell, stepRings);
    const honeycombSet = new Set(honeycombCells);
    // The honeycomb membership filter below discards anything outside the k-ring
    // disk, so fetching a wider disc than that footprint is pure wasted Overpass
    // work (this used to fetch 10-25 km and keep ~1.5 km).
    const effectiveRadius = Math.min(
      honeycombFetchRadiusM(lat, lon, honeycombCells, radius),
      rawRadius !== null ? radius : MAX_RADIUS_M,
    );

    const key = `${lat.toFixed(3)},${lon.toFixed(3)},${stepRes},${stepRings},${Math.round(effectiveRadius)}`;
    const cached = cacheGet(key);
    if (cached) return { ok: true, body: cached };

    const query = buildOverpassQuery(lat, lon, effectiveRadius, 15);
    let elements;
    try {
      // A single query at the honeycomb footprint: no second round, no pause
      // between rounds, no 10 km/25 km split to race.
      elements = await fetchOverpass(query, req.signal, {
        perMirrorTimeoutMs: perMirrorMs,
      });
    } catch {
      return { ok: false, key };
    }

    const seen = new Set<string>();
    const results: HealthcareResult[] = [];

    for (const el of elements) {
      const tags = el.tags ?? {};
      const type = classifyOsm(tags);
      if (!type) continue;
      const plat = el.lat ?? el.center?.lat;
      const plon = el.lon ?? el.center?.lon;
      if (typeof plat !== "number" || typeof plon !== "number") continue;

      // Honeycomb membership filter: only keep facilities inside the k-ring H3 disk
      const facilityCell = latLngToCell(plat, plon, stepRes);
      if (!honeycombSet.has(facilityCell)) continue;

      const dedupe = `${type}:${el.type}/${el.id}`;
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);

      const distanceKm = Math.round(haversineKm(lat, lon, plat, plon) * 10) / 10;
      results.push({
        id: `osm-${el.type}-${el.id}`,
        name: tags.name || `Unnamed ${type}`,
        type,
        latitude: plat,
        longitude: plon,
        distanceKm,
        phone: tags.phone || tags["contact:phone"] || null,
        website: tags.website || tags["contact:website"] || null,
        openingHours: tags.opening_hours || null,
        emergency: parseEmergency(tags),
        address: addressOf(tags),
      });
    }

    results.sort((a, b) => a.distanceKm - b.distanceKm);
    results.length = Math.min(results.length, MAX_RESULTS);

    const body: NearbyResponse = {
      success: true,
      userLocation: { latitude: lat, longitude: lon },
      radius: effectiveRadius,
      results,
    };
    cacheSet(key, body);
    return { ok: true, body };
  };

  const JSON_OK = (body: NearbyResponse) =>
    NextResponse.json(body, {
      headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
    });

  const LADDER_DEADLINE_MS = 50000;
  const startedAt = Date.now();
  let lastEmpty: NearbyResponse | null = null;
  let lastEmptyStep = -1;
  let retried = new Set<number>(); // footprints already given a second shot
  for (let i = 0; i < ladder.length; i++) {
    // Past the deadline we already have an honest narrower answer — stop.
    if (lastEmpty && Date.now() - startedAt >= LADDER_DEADLINE_MS) break;
    const step = ladder[i];
    // Wider footprints cover far more area, so they get a bigger first
    // budget; a replay always uses the short one. The deadline keeps a
    // ladder run against dead mirrors from stacking timeouts.
    const out = await searchStep(
      step.rings,
      step.resolution,
      retried.has(i) ? 8000 : i === 0 ? 16000 : 20000,
    );
    if (!out.ok) {
      // Mirrors flap in bursts. If we still hold a snapshot for this
      // footprint, hand it back immediately — a map with slightly old
      // facilities beats an error page (POIs change slowly; STALE_MAX_MS).
      const stale = cacheAny(out.key);
      if (stale) {
        return NextResponse.json(
          {
            ...stale.body,
            stale: true,
            staleAt: new Date(stale.at).toISOString(),
          },
          {
            headers: {
              "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
            },
          },
        );
      }
      // One fresh shot per footprint (mirrors recover in bursts, and only
      // ~2 of the 4 public ones are healthy — the others answer HTTP 200
      // with a broken-DB page). A failed *wider* footprint is "unknown",
      // not "empty": after its retry we keep climbing instead of capping
      // the search at the narrow answer.
      const withinDeadline = Date.now() - startedAt < LADDER_DEADLINE_MS;
      if (!retried.has(i) && withinDeadline) {
        retried.add(i);
        i -= 1; // replay this footprint once
        continue;
      }
      if (lastEmpty) continue;
      // First footprint failed twice: honest error — the UI offers
      // "Try again". fetchOverpass caps each race, so this can not hang
      // for minutes the way a sequential mirror walk used to.
      // Nothing to fall back on → honest error. fetchOverpass caps each
      // race, so this can not hang for minutes the way a sequential
      // mirror walk used to.
      return NextResponse.json(
        {
          success: false,
          message:
            "Healthcare search is temporarily unavailable. Please try again.",
        },
        { status: 502 },
      );
    }
    if (out.body.results.length > 0) {
      // `widened` tells the UI the search expanded by itself before finding
      // these (so it can say "widened to X km" instead of implying they
      // were right next door).
      return JSON_OK(i > 0 ? { ...out.body, widened: true } : out.body);
    }
    lastEmpty = out.body;
    lastEmptyStep = i;
  }

  // Every reachable footprint came back empty: hand back the widest one we
  // actually verified, flagged so the UI can show the radius that was tried.
  return JSON_OK({ ...lastEmpty!, widened: lastEmptyStep > 0 });
}
