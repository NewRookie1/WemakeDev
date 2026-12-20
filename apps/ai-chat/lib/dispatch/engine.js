// In-process ambulance-dispatch engine for the ai-chat app (port 3003).
//
// The prototype used to run as a standalone Express + Socket.io server on
// :3100 with the browser pushing/pulling over a socket. It now lives inside
// ai-chat: route handlers under /api/dispatch call this module, and the
// console polls /api/dispatch/state (see packages/ai-ui .../useDispatch.ts).
// One engine per server process — globalThis-guarded (see store.js) and
// started lazily on the first request so builds never spin up the tick.

import { config } from "./config.js";
import {
  store,
  bus,
  snapshot,
  resetStore,
  routeLines,
  logHistory,
  logEvent,
  serializeIncident,
} from "./store.js";
import { initFleet, tick } from "./simulation.js";
import { createIncident } from "./dispatch.js";
import { hospitalsNear } from "./hospitals.js";

const g = globalThis;

/** Start the fleet + simulation tick once per server process. */
export function ensureStarted() {
  if (g.__dispatchStarted) return;
  g.__dispatchStarted = true;

  // Server-side accumulators that used to live in the Express entry:
  // route polylines (kept per leg) and the rolling event log.
  bus.on("log", (evt) => {
    logHistory.push(evt);
    if (logHistory.length > 80) logHistory.shift();
  });
  bus.on("route", (r) => {
    const list = (routeLines[r.incidentId] ?? []).filter((x) => x.leg !== r.leg);
    routeLines[r.incidentId] = [
      ...list,
      { incidentId: r.incidentId, unitId: r.unitId, leg: r.leg, coords: r.coords },
    ];
  });
  bus.on("incident", (inc) => {
    // A finished call drops its route polylines (mirrors the old client logic).
    if (inc.status === "completed") delete routeLines[inc.id];
  });

  resetStore();
  initFleet();
  const timer = setInterval(tick, config.tickMs);
  // Never hold the process open just for the simulation.
  if (typeof timer.unref === "function") timer.unref();
}

/** GET /api/dispatch/health — liveness probe the console opens with. */
export function getHealth() {
  ensureStarted();
  const units = store.ambulances;
  return {
    online: true,
    ok: true,
    service: "swasthara-ambulance-dispatch",
    ambulances: units.length,
    available: units.filter((u) => u.status === "available" || u.status === "patrol").length,
    incidents: store.incidents.size,
    simSpeed: config.simSpeed,
    tickMs: config.tickMs,
  };
}

/** GET /api/dispatch/state — full console payload (snapshot + routes + logs). */
export function getState() {
  ensureStarted();
  return {
    online: true,
    ...snapshot(),
    routes: { ...routeLines },
    logs: [...logHistory],
  };
}

/** POST /api/dispatch/incidents — create an SOS (validated by the handler). */
export async function raiseIncident({ lat, lng, severity, patientName, condition, place }) {
  ensureStarted();
  const incident = await createIncident({ lat, lng, severity, patientName, condition, place });
  return serializeIncident(incident);
}

/** POST /api/dispatch/traffic — toggle a simulated traffic-jam zone. */
export function toggleTrafficZone(zoneId, active) {
  ensureStarted();
  const zone = store.trafficZones.find((z) => z.id === zoneId) || store.trafficZones[0];
  if (!zone) return null;
  zone.active = typeof active === "boolean" ? active : !zone.active;
  logEvent(
    "traffic",
    `${zone.active ? "🚗 Traffic jam reported" : "✅ Traffic cleared"}: ${zone.name} (speed ×${zone.speedFactor})`
  );
  return zone;
}

/** POST /api/dispatch/sim/reset — re-seed the fleet and clear call state. */
export function resetSimulation() {
  ensureStarted();
  for (const key of Object.keys(routeLines)) delete routeLines[key];
  logHistory.length = 0;
  resetStore();
  initFleet();
  logEvent("sim", "🔄 Simulation reset");
  return getState();
}

/** GET /api/dispatch/hospitals — seeded + live Overpass hospitals near a point. */
export function listHospitals(lat, lng) {
  return hospitalsNear(lat, lng);
}
