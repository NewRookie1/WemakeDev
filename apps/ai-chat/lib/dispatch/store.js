// In-memory store: fleet, incidents, traffic zones, event bus, route lines
// and the rolling event log. A real deployment swaps this for Redis/Postgres
// behind the same shape; for the prototype this keeps everything zero-setup.
//
// Everything lives on globalThis: the ai-chat server may bundle this module
// once per route chunk, and dev-mode HMR re-evaluates modules — stashing the
// state guarantees ONE store/bus per server process either way.

import { EventEmitter } from "node:events";
import { config } from "./config.js";

const g = globalThis;

export const bus = g.__dispatchBus ?? (g.__dispatchBus = new EventEmitter());
bus.setMaxListeners(50);

export const store =
  g.__dispatchStore ??
  (g.__dispatchStore = {
    ambulances: [],
    incidents: new Map(), // id -> incident
    trafficZones: [],
    h3Index: new Map(),
    // Operating area the fleet patrols. Starts at the configured city and is
    // re-homed around the patient when a call lands outside the fleet's range,
    // so the simulation always runs where the SOS actually came from.
    home: null,
    // Hospitals shown by the console. `null` → seeded list (startup); once a
    // patient-local search runs this holds *their* nearby hospitals, so a
    // re-homed fleet never displays another city's buildings.
    hospitals: null,
    seq: { incident: 0 },
  });

// Live route polylines keyed by incident (server-side replacement for the
// socket.io `route:update` stream) and the rolling event-log history the
// console receives with every state poll.
export const routeLines = g.__dispatchRoutes ?? (g.__dispatchRoutes = {});
export const logHistory = g.__dispatchLogs ?? (g.__dispatchLogs = []);

export function logEvent(type, message, meta = {}) {
  const evt = { ts: Date.now(), type, message, ...meta };
  bus.emit("log", evt);
  return evt;
}

export function resetStore() {
  store.ambulances = [];
  store.incidents.clear();
  store.h3Index = new Map();
  store.seq.incident = 0;
  store.hospitals = null;
  store.home = {
    name: config.city.name,
    lat: config.city.lat,
    lng: config.city.lng,
  };
  store.trafficZones = config.trafficZones.map((z) => ({
    ...z,
    bbox: { ...z.bbox },
  }));
}

/** Current operating area (config city until the first SOS recentres it). */
export function homePoint() {
  // Read-only lazily: never reset the store from here — a getter that wipes
  // live incidents would be a nasty surprise.
  if (!store.home) {
    store.home = {
      name: config.city.name,
      lat: config.city.lat,
      lng: config.city.lng,
    };
  }
  return store.home;
}

export function activeTrafficZones() {
  return store.trafficZones.filter((z) => z.active);
}

export function snapshot() {
  return {
    city: homePoint(),
    simSpeed: config.simSpeed,
    tickMs: config.tickMs,
    h3Resolution: config.h3Resolution,
    ambulances: store.ambulances.map(serializeAmbulance),
    incidents: [...store.incidents.values()].map(serializeIncident),
    trafficZones: store.trafficZones,
    hospitals: store.hospitals ?? config.hospitals,
  };
}

export function serializeAmbulance(u) {
  return {
    id: u.id,
    callsign: u.callsign,
    type: u.type, // ALS | BLS
    lat: round6(u.lat),
    lng: round6(u.lng),
    heading: Math.round(u.heading || 0),
    speedKmh: Math.round(u.speedKmh || 0),
    cruiseSpeedKmh: u.cruiseSpeedKmh,
    inTraffic: !!u.inTraffic,
    status: u.status, // available|enroute|atscene|tohospital|athospital|patrol
    h3Cell: u.h3Cell || null,
    incidentId: u.incidentId || null,
    etaMin: u.etaMin != null ? Math.round(u.etaMin * 10) / 10 : null,
    routeProgress: u.route ? clamp01(u.route.progressM / Math.max(1, u.route.totalM)) : null,
  };
}

export function serializeIncident(i) {
  return {
    id: i.id,
    lat: i.lat,
    lng: i.lng,
    severity: i.severity,
    patientName: i.patientName || "",
    condition: i.condition || "",
    status: i.status, // queued|assigned|pickedup|completed
    assignedUnitId: i.assignedUnitId || null,
    hospital: i.hospital || null, // {id,name,lat,lng}
    etaMin: i.etaMin != null ? Math.round(i.etaMin * 10) / 10 : null,
    roadKm: i.roadKm != null ? Math.round(i.roadKm * 100) / 100 : null,
    leg: i.leg || null, // 1 | 2
    timeline: i.timeline.slice(-12),
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

const round6 = (n) => Math.round(n * 1e6) / 1e6;
const clamp01 = (n) => Math.max(0, Math.min(1, n));

export function pushTimeline(incident, phase, message) {
  incident.timeline.push({ ts: Date.now(), phase, message });
  if (incident.timeline.length > 30) incident.timeline.splice(0, incident.timeline.length - 30);
  incident.updatedAt = Date.now();
}
