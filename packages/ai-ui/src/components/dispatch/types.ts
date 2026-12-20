// Wire types for the in-process dispatch engine (apps/ai-chat/lib/dispatch)
// — mirrors its `snapshot`, `serializeAmbulance`, `serializeIncident` so a
// `serializeIncident`) so a server-side shape change breaks compilation here
// instead of silently at runtime.
//
// Also home to the presentation metadata every dispatch component shares
// (status colours, severity pills, incident steps) and the small formatters.

// ── wire types ──────────────────────────────────────────────────────────────
export type AmbStatus =
  | "available"
  | "enroute"
  | "atscene"
  | "tohospital"
  | "athospital"
  | "patrol";
export type IncStatus = "queued" | "assigned" | "pickedup" | "completed";
export type Severity = "critical" | "high" | "moderate";

export interface AmbulanceUnit {
  id: string;
  callsign: string;
  type: "ALS" | "BLS";
  lat: number;
  lng: number;
  heading: number;
  speedKmh: number;
  cruiseSpeedKmh: number;
  inTraffic: boolean;
  status: AmbStatus;
  h3Cell: string | null;
  incidentId: string | null;
  etaMin: number | null;
  routeProgress: number | null;
}

export interface TimelineItem {
  ts: number;
  phase: string;
  message: string;
}

export interface Incident {
  id: string;
  lat: number;
  lng: number;
  severity: Severity;
  patientName: string;
  condition: string;
  status: IncStatus;
  assignedUnitId: string | null;
  hospital: { id: string; name: string; lat: number; lng: number } | null;
  etaMin: number | null;
  roadKm: number | null;
  leg: 1 | 2 | null;
  timeline: TimelineItem[];
  createdAt: number;
  updatedAt: number;
}

export interface TrafficZone {
  id: string;
  name: string;
  bbox: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  speedFactor: number;
  active: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Snapshot {
  city: { name: string; lat: number; lng: number };
  simSpeed: number;
  tickMs: number;
  h3Resolution: number;
  ambulances: AmbulanceUnit[];
  incidents: Incident[];
  trafficZones: TrafficZone[];
  hospitals: Hospital[];
}

export interface LogEvent {
  ts: number;
  type: string;
  message: string;
}

export interface RouteLeg {
  incidentId: string;
  leg: 1 | 2;
  coords: [number, number][]; // [lat, lng] — the server flips OSRM into this order
}

/** SOS pickup point as the form holds it (raw strings until submitted). */
export interface Pickup {
  lat: string;
  lng: string;
}

// ── presentation metadata ───────────────────────────────────────────────────
export const STATUS_META: Record<AmbStatus, { label: string; color: string }> = {
  available: { label: "Available", color: "#0d9488" },
  patrol: { label: "Patrol", color: "#64748b" },
  enroute: { label: "En route", color: "#d97706" },
  atscene: { label: "At scene", color: "#dc2626" },
  tohospital: { label: "To hospital", color: "#2563eb" },
  athospital: { label: "At hospital", color: "#7c3aed" },
};

export const SEV_META: Record<
  Severity,
  { label: string; color: string; pill: string; desc: string }
> = {
  critical: {
    label: "Critical",
    color: "#dc2626",
    pill: "d-pill-critical",
    desc: "Life-threatening — dispatch now",
  },
  high: {
    label: "High",
    color: "#f59e0b",
    pill: "d-pill-high",
    desc: "Serious — urgent response",
  },
  moderate: {
    label: "Moderate",
    color: "#2563eb",
    pill: "d-pill-moderate",
    desc: "Stable — prompt pickup",
  },
};

export const INC_STEPS: { key: IncStatus; label: string }[] = [
  { key: "queued", label: "Queued" },
  { key: "assigned", label: "Assigned" },
  { key: "pickedup", label: "Picked up" },
  { key: "completed", label: "Completed" },
];

export const INC_PILL: Record<IncStatus, string> = {
  queued: "d-pill",
  assigned: "d-pill-info",
  pickedup: "d-pill-high",
  completed: "d-pill-done",
};

/** Short clock time for timelines and the event log. */
export const fmtTime = (ts: number): string =>
  new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
