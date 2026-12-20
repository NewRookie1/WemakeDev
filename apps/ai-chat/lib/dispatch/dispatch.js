// Smart dispatch: H3 nearby search → OSRM Table ETAs → severity-aware
// unit selection → Leg 1 route (ambulance → patient). Leg 2 (patient →
// nearest hospital by driving ETA) starts on scene clearance.

import { config } from "./config.js";
import { store, bus, homePoint, logEvent, pushTimeline, serializeIncident } from "./store.js";
import { haversineM, buildH3Index, searchH3Rings, routeMetrics } from "./geo.js";
import { routeBetween, tableDurations } from "./osrm.js";
import { hospitalsNear } from "./hospitals.js";
import { rehomeFleet } from "./simulation.js";

const SEVERITIES = ["critical", "high", "moderate"];

export function normalizeSeverity(v) {
  const s = String(v || "").toLowerCase();
  if (SEVERITIES.includes(s)) return s;
  if (["1", "l1", "emergency", "code-red", "red"].includes(s)) return "critical";
  if (["2", "l2", "urgent", "orange"].includes(s)) return "high";
  return "moderate";
}

/** Build a driveable route object (OSRM geometry + cumulative metrics). */
export async function makeRoute(from, to) {
  const r = await routeBetween(from, to);
  const { cumM, totalM } = routeMetrics(r.coords);
  return {
    coords: r.coords,
    cumM,
    totalM,
    progressM: 0,
    distanceM: r.distanceM,
    durationSec: r.durationSec,
    source: r.source,
    destination: { lat: to.lat, lng: to.lng },
  };
}

export async function createIncident({ lat, lng, severity, patientName, condition, place }) {
  // A call can land anywhere — the fleet is seeded around a demo city. If the
  // patient is outside patrol range, re-home the simulation around them first
  // so the ambulance, traffic boxes and hospitals shown are *theirs*.
  const home = homePoint();
  const homeDistKm = haversineM(home.lat, home.lng, lat, lng) / 1000;
  if (homeDistKm > config.searchMaxRadiusKm) {
    rehomeFleet(lat, lng, place || `Patient area ${lat.toFixed(3)}, ${lng.toFixed(3)}`);
  }

  store.seq.incident += 1;
  const incident = {
    id: `INC-${String(store.seq.incident).padStart(3, "0")}`,
    lat: Number(lat),
    lng: Number(lng),
    severity: normalizeSeverity(severity),
    patientName: patientName?.toString().slice(0, 60) || "",
    condition: condition?.toString().slice(0, 120) || "",
    status: "queued",
    assignedUnitId: null,
    hospital: null,
    etaMin: null,
    roadKm: null,
    leg: null,
    timeline: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    dispatching: false,
  };
  store.incidents.set(incident.id, incident);
  // Refresh the console's hospital layer around *this* patient (async, cached
  // 1h) so the map doesn't keep showing another city's buildings.
  void hospitalsNear(lat, lng)
    .then(async (list) => {
      let plausible = list.filter((h) => h.distanceKm <= 60);
      if (plausible.length === 0) {
        // First shot may have hit a mirror burst (cached failure, seeds only)
        // — one fresh live search before the layer gives up.
        plausible = (await hospitalsNear(lat, lng, { fresh: true })).filter((h) => h.distanceKm <= 60);
      }
      if (plausible.length > 0) {
        // Display layer: the closest 5 only (list is distance-sorted).
        // Leg 2 routing uses hospitalsNear() directly, so the full list is
        // still available where it matters.
        store.hospitals = plausible.slice(0, 5).map(({ id, name, lat: hLat, lng: hLng }) => ({
          id,
          name,
          lat: hLat,
          lng: hLng,
        }));
        logEvent(
          "hospitals",
          `🏥 Hospital layer updated around the patient: ${store.hospitals.length} closest within 60 km (${plausible.filter((h) => h.source === "overpass").length} live from OSM)`
        );
      } else {
        // Nothing reachable from here: an empty layer is honest, another
        // city's buildings are not. Leg 2 still has its own search to fall
        // back on (see onSceneCleared).
        store.hospitals = [];
        logEvent("hospitals", "⚠️ No hospitals within 60 km of the patient — hospital layer cleared");
      }
    })
    .catch(() => {
      // keep the current hospital layer
    });
  pushTimeline(incident, "created", `SOS received (${incident.severity}) — finding fastest available ambulance…`);
  logEvent("sos", `🚨 ${incident.id} SOS (${incident.severity}) at ${incident.lat.toFixed(4)}, ${incident.lng.toFixed(4)}`, {
    incidentId: incident.id,
  });
  bus.emit("incident", serializeIncident(incident));
  // Fire-and-forget: OSRM calls must not block the HTTP response.
  void tryDispatchIncident(incident);
  return incident;
}

/** Re-attempt dispatch for every queued incident (called when a unit frees up). */
export function retryQueuedIncidents() {
  for (const inc of store.incidents.values()) {
    if (inc.status === "queued" && !inc.dispatching) void tryDispatchIncident(inc);
  }
}

async function tryDispatchIncident(incident) {
  if (incident.dispatching || incident.status !== "queued") return false;
  incident.dispatching = true;
  try {
    // 1) Spatial shortlist: H3 ring search around the patient.
    store.h3Index = buildH3Index(store.ambulances);
    const { candidates, centreCell, foundRing } = searchH3Rings(store.h3Index, incident.lat, incident.lng, store.ambulances);
    // "available" and "patrol" units are both dispatchable: a patrolling
    // unit simply abandons its patrol route and responds.
    const dispatchable = (u) => u.status === "available" || u.status === "patrol";
    let pool = candidates
      .map((c) => c.unit)
      .filter(dispatchable)
      .filter((u) => haversineM(u.lat, u.lng, incident.lat, incident.lng) <= config.searchMaxRadiusKm * 1000);

    if (pool.length === 0) {
      // H3 rings found nobody in range — fall back to any dispatchable unit.
      pool = store.ambulances.filter(dispatchable);
    }
    if (pool.length === 0) {
      pushTimeline(incident, "queued", "No ambulance available right now — queued, will dispatch the moment a unit frees up.");
      logEvent("dispatch", `${incident.id}: no available ambulance — queued`, { incidentId: incident.id });
      bus.emit("incident", serializeIncident(incident));
      return false;
    }

    // Nearest 8 by straight line go to the OSRM Table matrix (real driving ETAs).
    pool = [...pool]
      .sort((a, b) => haversineM(a.lat, a.lng, incident.lat, incident.lng) - haversineM(b.lat, b.lng, incident.lat, incident.lng))
      .slice(0, 8);
    const durations = await tableDurations({ lat: incident.lat, lng: incident.lng }, pool.map((u) => ({ lat: u.lat, lng: u.lng })));
    // Table API was called patient→units; duration is symmetric enough for ranking.
    const ranked = pool
      .map((unit, i) => ({ unit, etaSec: durations[i] ?? Infinity }))
      .sort((a, b) => a.etaSec - b.etaSec);

    // 2) Severity-aware pick:
    //    critical → fastest ALS present (lives depend on it), else fastest any
    //    high     → fastest ALS if within 8 min of the fastest unit, else fastest
    //    moderate → fastest_eta overall
    const fastest = ranked[0];
    const fastestAls = ranked.find((r) => r.unit.type === "ALS");
    let pick = fastest;
    let note = "";
    if (incident.severity === "critical" && fastestAls) {
      pick = fastestAls;
      note = pick.unit.id === fastest.unit.id ? "" : " (ALS required for critical — fastest ALS chosen)";
    } else if (incident.severity === "high" && fastestAls && fastestAls.etaSec <= fastest.etaSec + 8 * 60) {
      pick = fastestAls;
      note = pick.unit.id === fastest.unit.id ? "" : " (ALS preferred for high severity)";
    }

    const unit = pick.unit;
    const route = await makeRoute({ lat: unit.lat, lng: unit.lng }, { lat: incident.lat, lng: incident.lng });

    unit.status = "enroute";
    unit.incidentId = incident.id;
    unit.route = route;
    unit.rerouteCooldownTicks = 0;
    unit.etaMin = route.durationSec / 60;
    unit.destinationLabel = `Patient (${incident.id})`;

    incident.status = "assigned";
    incident.assignedUnitId = unit.id;
    incident.leg = 1;
    incident.etaMin = route.durationSec / 60;
    incident.roadKm = route.distanceM / 1000;
    incident.updatedAt = Date.now();
    pushTimeline(
      incident,
      "dispatched",
      `${unit.callsign} (${unit.type}) dispatched — ETA ${Math.max(1, Math.round(incident.etaMin))} min, ${incident.roadKm.toFixed(1)} km by road${note}. H3 rings searched: 0..${foundRing < 0 ? "fallback" : foundRing} (cell ${centreCell.slice(0, 8)}…).`
    );
    logEvent("dispatch", `✅ ${incident.id} → ${unit.callsign} (${unit.type}) ETA ${Math.round(incident.etaMin)} min via ${route.source}`, {
      incidentId: incident.id,
      unitId: unit.id,
    });
    bus.emit("incident", serializeIncident(incident));
    bus.emit("route", { incidentId: incident.id, unitId: unit.id, leg: 1, coords: route.coords });
    return true;
  } catch (err) {
    logEvent("error", `${incident.id} dispatch failed: ${err.message}`, { incidentId: incident.id });
    return false;
  } finally {
    incident.dispatching = false;
  }
}

/** Scene cleared (patient loaded): route patient → nearest hospital by driving ETA. */
export async function onSceneCleared(unit) {
  const incident = store.incidents.get(unit.incidentId);
  if (!incident) return;
  pushTimeline(incident, "pickedup", `Patient on board ${unit.callsign} — routing to nearest hospital…`);

  // Destinations must be near *this* patient. The seed list lives in one demo
  // city, so routing to it from anywhere else means a fake 400+ km drive —
  // only facilities within 60 km are honest Leg 2 destinations.
  const localOnly = (list) => list.filter((h) => h.distanceKm <= 60);
  let hospitals = localOnly(await hospitalsNear(incident.lat, incident.lng));
  if (hospitals.length === 0) {
    // Mirrors flap in bursts: one fresh live search before we give up.
    hospitals = localOnly(await hospitalsNear(incident.lat, incident.lng, { fresh: true }));
  }
  if (hospitals.length === 0) {
    // Nothing routable nearby (live search down, seeds are demo data): hand
    // the patient to local care and close — never invent a cross-state drive.
    incident.status = "completed";
    incident.leg = null;
    incident.etaMin = null;
    incident.roadKm = null;
    incident.updatedAt = Date.now();
    unit.status = "available";
    unit.route = null;
    unit.incidentId = null;
    unit.etaMin = null;
    unit.destinationLabel = null;
    unit.idleTicks = 2;
    pushTimeline(
      incident,
      "completed",
      "No hospital within 60 km could be found (live search unavailable) — patient handed to local care. Incident closed."
    );
    logEvent("dispatch", `⚠️ ${incident.id}: no hospital within 60 km — closed at scene`, {
      incidentId: incident.id,
      unitId: unit.id,
    });
    bus.emit("incident", serializeIncident(incident));
    retryQueuedIncidents();
    return;
  }
  const shortlist = hospitals.slice(0, 8);
  const durations = await tableDurations({ lat: incident.lat, lng: incident.lng }, shortlist);
  let best = 0;
  for (let i = 1; i < shortlist.length; i++) if ((durations[i] ?? Infinity) < (durations[best] ?? Infinity)) best = i;
  const hospital = shortlist[best];

  const route = await makeRoute(
    { lat: incident.lat, lng: incident.lng },
    { lat: hospital.lat, lng: hospital.lng }
  );
  unit.status = "tohospital";
  unit.route = route;
  unit.rerouteCooldownTicks = 0;
  unit.etaMin = route.durationSec / 60;
  unit.destinationLabel = hospital.name;

  incident.status = "pickedup";
  incident.leg = 2;
  incident.hospital = { id: hospital.id, name: hospital.name, lat: hospital.lat, lng: hospital.lng };
  incident.etaMin = route.durationSec / 60;
  incident.roadKm = route.distanceM / 1000;
  incident.updatedAt = Date.now();
  pushTimeline(
    incident,
    "leg2",
    `En route to ${hospital.name} — ${Math.max(1, Math.round(incident.etaMin))} min, ${incident.roadKm.toFixed(1)} km by road (${route.source}).`
  );
  logEvent("dispatch", `🏥 ${incident.id} → ${hospital.name} (≈${Math.round(incident.etaMin)} min)`, {
    incidentId: incident.id,
    unitId: unit.id,
  });
  bus.emit("incident", serializeIncident(incident));
  bus.emit("route", { incidentId: incident.id, unitId: unit.id, leg: 2, coords: route.coords });
}

/** Arrived at hospital: incident completed, unit turns around then frees up. */
export function onArrivedAtHospital(unit) {
  const incident = store.incidents.get(unit.incidentId);
  unit.status = "athospital";
  unit.waitTicks = 4; // turnaround before available again
  unit.route = null;
  unit.etaMin = null;
  if (incident) {
    incident.status = "completed";
    incident.leg = null;
    incident.etaMin = null;
    incident.updatedAt = Date.now();
    pushTimeline(incident, "completed", `Delivered to ${incident.hospital?.name || "hospital"}. Incident closed.`);
    bus.emit("incident", serializeIncident(incident));
  }
  logEvent("dispatch", `🏁 ${unit.callsign} delivered ${incident?.id || ""} — turning around`, { unitId: unit.id });
  unit.incidentId = null;
  unit.destinationLabel = null;
}
