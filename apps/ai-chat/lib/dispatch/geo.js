// Geospatial helpers: distances, bearings, point-to-route deviation, and
// the H3 spatial index used to find nearby ambulances.

import { latLngToCell, cellToLatLng, gridRing, gridDistance } from "h3-js";
import { config } from "./config.js";

const R_EARTH_M = 6371000;
const toRad = (d) => (d * Math.PI) / 180;

export function haversineM(aLat, aLng, bLat, bLng) {
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_EARTH_M * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Initial bearing a→b in degrees (0=N). */
export function bearingDeg(aLat, aLng, bLat, bLng) {
  const y = Math.sin(toRad(bLng - aLng)) * Math.cos(toRad(bLat));
  const x =
    Math.cos(toRad(aLat)) * Math.sin(toRad(bLat)) -
    Math.sin(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.cos(toRad(bLng - aLng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** Distance from point P to segment A–B (metres, equirectangular approx — fine at city scale). */
export function pointSegmentDistanceM(pLat, pLng, aLat, aLng, bLat, bLng) {
  const kx = Math.cos(toRad(pLat)) * 111320;
  const ky = 110540;
  const px = pLng * kx, py = pLat * ky;
  const ax = aLng * kx, ay = aLat * ky;
  const bx = bLng * kx, by = bLat * ky;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/** Min distance (m) from a point to a polyline of [lat,lng] pairs. */
export function distanceToPolylineM(lat, lng, coords) {
  if (!coords || coords.length === 0) return Infinity;
  if (coords.length === 1) return haversineM(lat, lng, coords[0][0], coords[0][1]);
  let best = Infinity;
  for (let i = 0; i < coords.length - 1; i++) {
    const d = pointSegmentDistanceM(lat, lng, coords[i][0], coords[i][1], coords[i + 1][0], coords[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

/** Cumulative distances (m) along a polyline + total. */
export function routeMetrics(coords) {
  const cum = [0];
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineM(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1]);
    cum.push(total);
  }
  return { cumM: cum, totalM: total };
}

/** Lat/lng at `distanceM` along a route with cumulative metrics. */
export function positionAtDistance(coords, cumM, distanceM) {
  if (coords.length === 0) return null;
  if (distanceM <= 0 || coords.length === 1) return coords[0];
  let i = 1;
  while (i < cumM.length && cumM[i] < distanceM) i++;
  if (i >= cumM.length) return coords[coords.length - 1];
  const segLen = cumM[i] - cumM[i - 1] || 1;
  const t = (distanceM - cumM[i - 1]) / segLen;
  return [
    coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
    coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
  ];
}

/** Random point within radiusM of a centre (metres, bearing random). */
export function randomPointNear(lat, lng, radiusM) {
  const d = Math.sqrt(Math.random()) * radiusM;
  const brg = Math.random() * Math.PI * 2;
  const dLat = (d * Math.cos(brg)) / 111320;
  const dLng = (d * Math.sin(brg)) / (111320 * Math.cos(toRad(lat)));
  return { lat: lat + dLat, lng: lng + dLng };
}

export function inBbox(lat, lng, bbox) {
  return lat >= bbox.minLat && lat <= bbox.maxLat && lng >= bbox.minLng && lng <= bbox.maxLng;
}

// ── H3 spatial index ────────────────────────────────────────────────────────
// Ambulances are bucketed by their res-7 H3 cell every tick. A dispatch
// search walks expanding H3 rings (gridRing k=0,1,2…) around the patient
// until it has candidates — no full-fleet scan, and the ring depth gives a
// natural "search radius" that grows only as far as needed.

export function cellOf(lat, lng) {
  return latLngToCell(lat, lng, config.h3Resolution);
}

export function buildH3Index(ambulances) {
  const index = new Map(); // cell -> ambulance[]
  for (const u of ambulances) {
    const cell = cellOf(u.lat, u.lng);
    u.h3Cell = cell;
    if (!index.has(cell)) index.set(cell, []);
    index.get(cell).push(u);
  }
  return index;
}

/**
 * Collect ambulances by expanding H3 rings around (lat,lng).
 * Returns every unit found within `maxRing` rings (caller filters by
 * status/distance). `foundRing` = shallowest ring containing ≥1 unit.
 */
export function searchH3Rings(index, lat, lng, ambulances, maxRing = 6) {
  const centre = cellOf(lat, lng);
  const byId = new Map(ambulances.map((u) => [u.id, u]));
  const seen = new Set();
  const found = [];
  let foundRing = -1;
  for (let k = 0; k <= maxRing; k++) {
    const cells = k === 0 ? [centre] : gridRing(centre, k);
    for (const cell of cells) {
      for (const u of index.get(cell) || []) {
        if (!seen.has(u.id)) {
          seen.add(u.id);
          found.push({ unit: u, ring: k, gridDistance: safeGridDistance(centre, cell) });
          if (foundRing === -1) foundRing = k;
        }
      }
    }
    // Stop two rings past first contact: enough candidates for ETA ranking
    // without scanning the whole city.
    if (foundRing !== -1 && k >= foundRing + 2) break;
  }
  return { candidates: found, centreCell: centre, foundRing };
}

function safeGridDistance(a, b) {
  try {
    return gridDistance(a, b);
  } catch {
    return -1;
  }
}

export { cellToLatLng };
