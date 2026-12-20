// Fleet simulation engine: patrol movement, route following, traffic
// slowdowns, dynamic rerouting, and arrival/phase transitions.
// Runs on a fixed tick (default 2s wall-clock); movement is scaled by
// SIM_SPEED so a full mission plays out in tens of seconds.

import { config } from "./config.js";
import { store, bus, homePoint, logEvent, pushTimeline, serializeAmbulance, serializeIncident, activeTrafficZones } from "./store.js";
import { buildH3Index, inBbox, positionAtDistance, bearingDeg, randomPointNear, distanceToPolylineM } from "./geo.js";
import { makeRoute, onSceneCleared, onArrivedAtHospital, retryQueuedIncidents } from "./dispatch.js";

// Deterministic-ish home spots around the city centre (lat/lng offsets).
const HOME_OFFSETS = [
  [0.012, 0.014], [-0.016, 0.021], [0.021, -0.016], [-0.009, -0.021],
  [0.031, 0.006], [-0.026, -0.011], [0.006, 0.032], [-0.031, 0.016],
  [0.017, 0.026], [-0.013, -0.028], [0.036, -0.008], [-0.036, -0.004],
];

export function initFleet() {
  const home = homePoint();
  store.ambulances = [];
  for (let i = 0; i < config.fleetSize; i++) {
    const [dLat, dLng] = HOME_OFFSETS[i % HOME_OFFSETS.length];
    const type = i < 3 ? "ALS" : "BLS"; // first 3 units are ALS
    store.ambulances.push({
      id: `AMB-${String(i + 1).padStart(2, "0")}`,
      callsign: `AMB-${String(i + 1).padStart(2, "0")}`,
      type,
      lat: home.lat + dLat,
      lng: home.lng + dLng,
      heading: Math.floor(Math.random() * 360),
      cruiseSpeedKmh: Math.round((type === "ALS" ? 46 : 39) + Math.random() * 8),
      speedKmh: 0,
      inTraffic: false,
      status: "available",
      route: null,
      waitTicks: 0,
      idleTicks: Math.floor(Math.random() * 3),
      patrolPending: false,
      rerouting: false,
      rerouteCooldownTicks: 0,
      incidentId: null,
      etaMin: null,
      destinationLabel: null,
      h3Cell: null,
    });
  }
  store.h3Index = buildH3Index(store.ambulances);
  logEvent("fleet", `🚑 Simulated fleet ready: ${store.ambulances.length} ambulances (${store.ambulances.filter((u) => u.type === "ALS").length} ALS / ${store.ambulances.filter((u) => u.type === "BLS").length} BLS) around ${home.name}`);
}

/**
 * Re-home the fleet around a point — called when an SOS lands outside the
 * patrol area, so the simulation (fleet positions, patrol radius, traffic
 * boxes, hospital list) actually happens where the patient is rather than
 * hundreds of km away in the seeded city.
 *
 * Only *idle* units teleport: anyone mid-mission is already committed and
 * keeps driving to their patient.
 */
export function rehomeFleet(lat, lng, label) {
  const prev = homePoint();
  const moved = { lat: lat - prev.lat, lng: lng - prev.lng };
  store.home = {
    name: label || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    lat,
    lng,
  };

  let relocated = 0;
  for (const unit of store.ambulances) {
    const idle =
      unit.status === "available" ||
      unit.status === "patrol" ||
      unit.status === "athospital";
    const committed =
      unit.status === "enroute" || unit.status === "atscene" || unit.status === "tohospital";
    if (committed) continue;
    if (!idle) continue;
    // Patrol/athospital units carry a route or a wait state — drop both so
    // they re-derive everything from the new home on the next tick.
    unit.route = null;
    unit.patrolPending = false;
    unit.rerouting = false;
    unit.waitTicks = 0;
    unit.idleTicks = 1 + Math.floor(Math.random() * 3);
    unit.status = "available";
    unit.etaMin = null;
    unit.destinationLabel = null;
    unit.inTraffic = false;
    unit.speedKmh = 0;
    relocated += 1;
  }
  if (relocated > 0) {
    // Re-seed positions around the new home (keeps the same spread pattern).
    const targets = store.ambulances.filter((u) => u.status === "available" && !u.route && !u.incidentId);
    targets.forEach((unit, i) => {
      const [dLat, dLng] = HOME_OFFSETS[i % HOME_OFFSETS.length];
      unit.lat = lat + dLat;
      unit.lng = lng + dLng;
    });
  }

  // Traffic boxes move with the operating area so jams still mean something.
  for (const zone of store.trafficZones) {
    zone.bbox.minLat += moved.lat;
    zone.bbox.maxLat += moved.lat;
    zone.bbox.minLng += moved.lng;
    zone.bbox.maxLng += moved.lng;
  }

  store.h3Index = buildH3Index(store.ambulances);
  logEvent(
    "fleet",
    `📍 Fleet re-homed to ${store.home.name} (${relocated} idle unit${relocated === 1 ? "" : "s"} relocated) to cover an SOS outside the patrol area`
  );
}

function trafficFactorAt(lat, lng) {
  let factor = 1;
  let zone = null;
  for (const z of activeTrafficZones()) {
    if (inBbox(lat, lng, z.bbox)) {
      factor = Math.min(factor, z.speedFactor);
      zone = z;
    }
  }
  return { factor, zone };
}

function routeAheadInTraffic(unit) {
  if (!unit.route) return null;
  for (const aheadM of [120, 300, 550]) {
    const p = positionAtDistance(unit.route.coords, unit.route.cumM, unit.route.progressM + aheadM);
    if (!p) continue;
    const { zone } = trafficFactorAt(p[0], p[1]);
    if (zone) return zone;
  }
  return null;
}

async function assignPatrol(unit) {
  if (unit.patrolPending || unit.route) return;
  unit.patrolPending = true;
  try {
    const home = homePoint();
    const dest = randomPointNear(home.lat, home.lng, 6500);
    const route = await makeRoute({ lat: unit.lat, lng: unit.lng }, dest);
    // Unit may have been dispatched meanwhile — only patrol if still free.
    if (unit.status === "available" && !unit.route) {
      unit.route = route;
      unit.status = "patrol";
      unit.destinationLabel = "Patrol";
      unit.etaMin = route.durationSec / 60;
    }
  } catch {
    // makeRoute never throws (OSRM fallback), but stay safe.
  } finally {
    unit.patrolPending = false;
  }
}

async function reroute(unit, reason) {
  if (unit.rerouting || !unit.route) return;
  unit.rerouting = true;
  const dest = unit.route.destination;
  const leg = unit.status === "tohospital" ? 2 : 1;
  try {
    const fresh = await makeRoute({ lat: unit.lat, lng: unit.lng }, dest);
    unit.route = fresh;
    unit.rerouteCooldownTicks = 10; // ≥20s between reroutes
    unit.etaMin = fresh.durationSec / 60;
    const incident = store.incidents.get(unit.incidentId);
    const msg = `♻️ ${unit.callsign} rerouted (${reason}) — new ETA ${Math.max(1, Math.round(unit.etaMin))} min via ${fresh.source}`;
    logEvent("reroute", msg, { unitId: unit.id, incidentId: unit.incidentId });
    if (incident) {
      pushTimeline(incident, "reroute", msg);
      bus.emit("incident", serializeIncident(incident));
    }
    bus.emit("route", { incidentId: unit.incidentId, unitId: unit.id, leg, coords: fresh.coords });
  } catch {
    // keep old route
  } finally {
    unit.rerouting = false;
  }
}

function arrive(unit) {
  const route = unit.route;
  unit.route = null;
  unit.speedKmh = 0;
  unit.inTraffic = false;
  if (unit.status === "patrol") {
    unit.status = "available";
    unit.waitTicks = 0;
    unit.idleTicks = 2 + Math.floor(Math.random() * 4);
    unit.etaMin = null;
    unit.destinationLabel = null;
    return;
  }
  if (unit.status === "enroute") {
    unit.status = "atscene";
    unit.waitTicks = 3; // ~6s on scene loading the patient
    unit.etaMin = null;
    const incident = store.incidents.get(unit.incidentId);
    if (incident) {
      pushTimeline(incident, "arrived", `${unit.callsign} arrived at patient — loading…`);
      logEvent("dispatch", `📍 ${unit.callsign} on scene at ${incident.id}`, { unitId: unit.id, incidentId: incident.id });
      bus.emit("incident", serializeIncident(incident));
    }
    return;
  }
  if (unit.status === "tohospital") {
    onArrivedAtHospital(unit);
  }
  void route;
}

function advance(unit, dtSimSec) {
  const { factor } = trafficFactorAt(unit.lat, unit.lng);
  unit.inTraffic = factor < 1;
  unit.speedKmh = unit.cruiseSpeedKmh * factor;
  const stepM = (unit.speedKmh / 3.6) * dtSimSec;
  const r = unit.route;
  r.progressM += stepM;

  if (r.progressM >= r.totalM - 40) {
    const end = r.coords[r.coords.length - 1];
    unit.lat = end[0];
    unit.lng = end[1];
    arrive(unit);
    return;
  }

  const prev = positionAtDistance(r.coords, r.cumM, Math.max(0, r.progressM - stepM));
  const pos = positionAtDistance(r.coords, r.cumM, r.progressM);
  unit.lat = pos[0];
  unit.lng = pos[1];
  if (prev) unit.heading = bearingDeg(prev[0], prev[1], pos[0], pos[1]);

  const remaining = Math.max(0, r.totalM - r.progressM);
  const frac = r.totalM > 0 ? remaining / r.totalM : 0;
  unit.etaMin = (r.durationSec / 60) * frac * (unit.inTraffic ? 1.35 : 1);

  // Dynamic rerouting for live missions: traffic ahead or big deviation.
  if ((unit.status === "enroute" || unit.status === "tohospital") && unit.rerouteCooldownTicks <= 0 && !unit.rerouting) {
    const zoneAhead = routeAheadInTraffic(unit);
    const deviationM = distanceToPolylineM(unit.lat, unit.lng, r.coords);
    if (zoneAhead) {
      void reroute(unit, `traffic ahead at ${zoneAhead.name}`);
    } else if (deviationM > 300) {
      void reroute(unit, `off-route by ${Math.round(deviationM)}m`);
    }
  }
}

export function tick() {
  const dtSimSec = (config.tickMs / 1000) * config.simSpeed;

  for (const unit of store.ambulances) {
    if (unit.rerouteCooldownTicks > 0) unit.rerouteCooldownTicks--;

    if (unit.status === "atscene") {
      unit.speedKmh = 0;
      if (unit.waitTicks > 0) unit.waitTicks--;
      if (unit.waitTicks === 0 && !unit.sceneClearing) {
        unit.sceneClearing = true;
        void onSceneCleared(unit).finally(() => {
          unit.sceneClearing = false;
        });
      }
      continue;
    }
    if (unit.status === "athospital") {
      unit.speedKmh = 0;
      if (unit.waitTicks > 0) unit.waitTicks--;
      if (unit.waitTicks === 0) {
        unit.status = "available";
        unit.idleTicks = 1;
        logEvent("fleet", `✅ ${unit.callsign} available again`, { unitId: unit.id });
        retryQueuedIncidents();
      }
      continue;
    }
    if (unit.route) {
      advance(unit, dtSimSec);
      continue;
    }
    // Available & idle → head out on patrol after a short pause.
    if (unit.status === "available") {
      unit.speedKmh = 0;
      if (unit.idleTicks > 0) unit.idleTicks--;
      else void assignPatrol(unit);
    }
  }

  store.h3Index = buildH3Index(store.ambulances);
  // Queued incidents retry every tick: units cycle patrol↔available
  // constantly, and a unit freeing up at a hospital also lands here.
  retryQueuedIncidents();
  bus.emit("fleet", store.ambulances.map(serializeAmbulance));
}
