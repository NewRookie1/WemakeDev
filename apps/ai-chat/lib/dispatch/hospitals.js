// Hospital directory: seeded list + live Overpass enrichment.
//
// On first need around a point we ask Overpass for real hospitals/clinics
// within 15 km and cache them (1h). Any failure → seeded list only, so the
// prototype never hard-depends on Overpass being up.

import { config } from "./config.js";
import { haversineM } from "./geo.js";
// Same racing mirror client the nearby map uses: it fires every public
// mirror in parallel and takes the first valid JSON, so one busy mirror
// never delays a search (a sequential walk paid each mirror's timeout in
// turn and usually never reached the healthy one).
import { fetchOverpass } from "@swasthara/ai-ui";

const CACHE_TTL_MS = 60 * 60 * 1000;
// A miss (every mirror down/busy) must not pin the seed-only answer for an
// hour — public mirrors recover in bursts, so retry soon.
const FAILURE_TTL_MS = 60 * 1000;
const cache = new Map(); // key rounded lat,lng -> { at, hospitals, live }

const cacheKey = (lat, lng) => `${lat.toFixed(2)},${lng.toFixed(2)}`;

function seededNear(lat, lng) {
  return config.hospitals.map((h) => ({
    ...h,
    distanceKm: haversineM(lat, lng, h.lat, h.lng) / 1000,
    source: "seed",
  }));
}

/** Map one Overpass element to a hospital record. */
function toHospital(el, lat, lng) {
  const hLat = el.lat ?? el.center?.lat;
  const hLng = el.lon ?? el.center?.lon;
  return {
    id: `osm-${el.type}-${el.id}`,
    name: el.tags?.name || `Unnamed ${el.tags?.amenity || "hospital"}`,
    lat: hLat,
    lng: hLng,
    distanceKm: haversineM(lat, lng, hLat, hLng) / 1000,
    source: "overpass",
  };
}

/**
 * Query every public Overpass mirror in parallel; first valid JSON wins.
 * Two shots: a cheap 5 km query first (most towns have a facility that
 * close, and a small `around` disc is far easier for a busy mirror to
 * answer inside the budget), then widen to 15 km only if it comes back
 * empty. A single 15 km query regularly lost the race to the mirrors'
 * timeout — which is how the fleet ended up routing to demo seeds.
 */
async function fetchOverpassHospitals(lat, lng) {
  for (const radiusM of [5000, 15000]) {
    const q = `[out:json][timeout:15];(node["amenity"="hospital"](around:${radiusM},${lat},${lng});way["amenity"="hospital"](around:${radiusM},${lat},${lng});node["amenity"="clinic"](around:${radiusM},${lat},${lng});way["amenity"="clinic"](around:${radiusM},${lat},${lng}););out center tags 60;`;
    let elements;
    try {
      elements = await fetchOverpass(q, undefined, { perMirrorTimeoutMs: 16000 });
    } catch {
      continue; // every mirror failed on this shot — try the wider one
    }
    if (elements.length > 0) return elements.map((el) => toHospital(el, lat, lng));
  }
  // Every mirror failed (down/at-capacity/broken DB) → seeded list only.
  return [];
}

/**
 * Hospitals to consider for a patient at (lat,lng): seeded list always,
 * merged with live Overpass results (deduped within 300m of a seed).
 * Sorted by straight-line distance ascending (caller re-ranks by ETA).
 *
 * `opts.fresh` bypasses the cache and re-queries Overpass — used when the
 * first shot hit a mirror burst and the cached answer has no live data.
 */
export async function hospitalsNear(lat, lng, opts = {}) {
  const key = cacheKey(lat, lng);
  const hit = cache.get(key);
  if (!opts.fresh && hit) {
    const ttl = hit.live ? CACHE_TTL_MS : FAILURE_TTL_MS;
    if (Date.now() - hit.at < ttl) return hit.hospitals;
  }

  const seeded = seededNear(lat, lng);
  let merged = seeded;
  let live = [];
  try {
    live = await fetchOverpassHospitals(lat, lng);
  } catch {
    // Overpass down/busy — seeded hospitals still make dispatch work.
  }
  if (live.length > 0) {
    const extra = live.filter(
      (h) => !seeded.some((s) => haversineM(s.lat, s.lng, h.lat, h.lng) < 300)
    );
    merged = [...seeded, ...extra].sort((a, b) => a.distanceKm - b.distanceKm);
  }

  // The seed list sits in one demo city, so it is often hundreds of km from a
  // patient elsewhere. Keep only plausibly-reachable hospitals when any exist;
  // when none do, return the seeds unfiltered so callers can still see what we
  // have (Leg 2 applies its own 60 km rule and refuses to drive to demo data).
  const local = merged.filter((h) => h.distanceKm <= 60);
  if (local.length > 0) merged = local;

  cache.set(key, { at: Date.now(), hospitals: merged, live: live.length > 0 });
  return merged;
}
