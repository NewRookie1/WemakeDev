// ─── ai-engine client (canonical copy) ───
// ai-chat and hospital_terminal copies were byte-identical; this is that
// file moved verbatim. Per-app lib/ai-engine.ts files are re-export shims.

/*
 * Swasthara AI Engine client — dynamic port of
 * services/ai-engine/static-frontend/index.html logic.
 *
 * New file only: does not modify any existing hospital_terminal code.
 * Backend base URL is env-based:
 *   NEXT_PUBLIC_AI_ENGINE_URL (e.g. http://localhost:8000/api/v1)
 * Falls back to localhost for local dev, matching static-frontend behaviour.
 *
 * No demo data: when the backend is unreachable callers receive empty
 * results with `offline: true` and render an empty state.
 */

export const AI_ENGINE_BASE_URL =
  process.env.NEXT_PUBLIC_AI_ENGINE_URL?.replace(/\/$/, "") ||
  "http://localhost:8000/api/v1";

export const DEFAULT_LAT = 19.076;
export const DEFAULT_LNG = 72.8777;

export type FacilityType = "hospital" | "clinic" | "lab" | "ambulance";

export interface FacilityItem {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  dist?: number;
  wait?: number;
  phone?: string;
  emerg?: boolean;
  beds?: Record<string, number>;
  spec?: string[];
  rating?: number;
  address?: string;
  isBackend?: boolean;
  isExternal?: boolean;
  status?: string;
  driver?: string;
  contact?: string;
  hospital?: string;
}

export interface ChatTriageResult {
  triage_level: number;
  confidence_score?: number;
  recommended_action?: string;
  [key: string]: unknown;
}

export interface ChatResponse {
  message: string;
  triage_result?: ChatTriageResult | null;
  symptom_analysis?: {
    detected_symptoms?: Array<{ layman_term?: string }>;
  } | null;
  icd_matches?: Array<Record<string, unknown>>;
  requires_ambulance_confirmation?: boolean;
  /** Backend is asking for a YES/NO before it dispatches anything. */
  conversation_stage?: string;
  /** Whether the backend's own (separate) fleet reports a free unit. */
  ambulance_available?: boolean;
  open_map?: boolean;
  [key: string]: unknown;
}

export interface ChatMessage {
  id: string;
  who: "bot" | "user";
  text: string;
  emergency?: boolean;
  time: string;
}

export const GREETING = `Hello! I'm **Swasthara AI**

Powered by ICD-10-CM 2026 · GNN + ANN + Decision Tree ensemble.

**Describe your symptoms** naturally — I'll assess your condition, identify possible causes and help you find the right hospital, clinic or lab nearby.

Examples:
- "I have crushing chest pain for 2 hours"
- "Severe headache and I can't see properly"
- "Fever and cough for 3 days"

What are you experiencing?`;

export const QUICK_PROMPTS = [
  {
    label: "Chest pain",
    text: "I have severe chest pain and difficulty breathing",
  },
  { label: "Headache", text: "I have severe headache and dizziness" },
  { label: "Fever & cough", text: "I have fever and cough for 3 days" },
  { label: "Stomach pain", text: "I have stomach pain and nausea" },
  { label: "Weakness", text: "I feel extremely weak and fatigued" },
];

export function createSessionId(): string {
  return "sess_" + Math.random().toString(36).slice(2, 11);
}

export function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Minimal markdown-lite renderer (same rules as static md()). Returns safe HTML. */
export function renderMarkdownLite(input: string): string {
  const escaped = input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>")
    .replace(/^• /gm, "&bull; ")
    .replace(/^- /gm, "&bull; ");
}

async function fetchJson(
  url: string,
  init?: RequestInit,
  timeoutMs = 12000,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendChatMessage(
  sessionId: string,
  message: string,
  lat: number,
  lng: number,
): Promise<{ response: ChatResponse; offline: boolean }> {
  const body = JSON.stringify({
    session_id: sessionId,
    message,
    user_location: { lat, lng },
    location: { lat, lng },
  });
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  try {
    const data = (await fetchJson(
      `${AI_ENGINE_BASE_URL}/chat/message`,
      init,
    )) as ChatResponse;
    return { response: data, offline: false };
  } catch {
    return {
      response: {
        message: `⚠️ **AI engine unreachable**\n\nWe're having trouble checking your symptoms right now. Please try again in a moment, or call 108 in an emergency. \n\nYour message was: *${message}*`,
      },
      offline: true,
    };
  }
}

export async function fetchNearbyFacilities(
  lat: number,
  lng: number,
  radiusKm = 10,
  triageLevel = 5,
): Promise<{ facilities: FacilityItem[]; offline: boolean }> {
  try {
    const data = (await fetchJson(
      `${AI_ENGINE_BASE_URL}/facilities/nearby?lat=${lat}&lng=${lng}&radius_km=${radiusKm}&triage_level=${triageLevel}`,
    )) as Array<Record<string, unknown>>;
    const facilities: FacilityItem[] = (Array.isArray(data) ? data : []).map(
      (f, i) => {
        const loc =
          (f.location as { lat?: number; lng?: number } | undefined) || {};
        return {
          id: String(f.facility_id ?? f.id ?? `f${i}`),
          name: String(f.facility_name ?? f.name ?? "Unknown facility"),
          type: String(f.facility_type ?? f.type ?? "hospital"),
          lat: Number(f.lat ?? loc.lat ?? 0),
          lng: Number(f.lng ?? loc.lng ?? 0),
          dist: Number(f.distance_km ?? f.dist ?? 0),
          wait: Number(f.wait_time_mins ?? f.wait ?? 15),
          phone: String(f.phone ?? ""),
          emerg: Boolean(f.is_emergency ?? f.emerg ?? false),
          beds:
            (f.available_beds as Record<string, number> | undefined) ??
            (f.beds as Record<string, number> | undefined) ??
            {},
          spec:
            (f.specializations as string[] | undefined) ??
            (f.spec as string[] | undefined) ??
            [],
          rating: Number(f.rating ?? 4.0),
          address: String(f.address ?? ""),
          isBackend: true,
        };
      },
    );
    return { facilities, offline: false };
  } catch {
    // No demo data: callers show an empty state when the backend is unreachable.
    return { facilities: [], offline: true };
  }
}

export async function checkAmbulanceAvailability(
  lat: number,
  lng: number,
): Promise<unknown> {
  const body = JSON.stringify({ lat, lng });
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  return fetchJson(`${AI_ENGINE_BASE_URL}/ambulance/availability`, init);
}

export async function dispatchAmbulance(
  lat: number,
  lng: number,
  triageLevel: number,
  condition: string,
): Promise<unknown> {
  const body = JSON.stringify({
    lat,
    lng,
    triage_level: triageLevel,
    triageLevel,
    condition,
  });
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  return fetchJson(`${AI_ENGINE_BASE_URL}/ambulance/dispatch`, init);
}

export async function selectFacility(payload: {
  session_id: string;
  facility: FacilityItem;
  triage_level: number;
  triage_data?: unknown;
  symptoms?: unknown;
  icd_matches?: unknown;
}): Promise<unknown> {
  const { facility, triage_level } = payload;
  const action =
    triage_level <= 3 && facility.type === "hospital"
      ? "allocate_bed"
      : "schedule_appointment";
  const body = JSON.stringify({
    session_id: payload.session_id,
    facility_id: facility.id,
    facility_name: facility.name,
    facility_type: facility.type,
    facility_address: facility.address ?? "",
    facility_phone: facility.phone ?? "",
    distance_km: facility.dist ?? 0,
    triage_level,
    action,
    triage_data: payload.triage_data ?? null,
    symptoms: payload.symptoms ?? [],
    icd_matches: payload.icd_matches ?? [],
    timestamp: new Date().toISOString(),
  });
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  // integration router has no doubled prefix
  return fetchJson(`${AI_ENGINE_BASE_URL}/integration/facility-selected`, init);
}

export async function generateReferral(
  sessionId: string,
  triageLevel: number,
  facilityId?: string | null,
): Promise<{ hospital_url?: string; token?: string }> {
  const body = JSON.stringify({
    session_id: sessionId,
    triage_level: triageLevel,
    facility_id: facilityId ?? null,
  });
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  const data = (await fetchJson(
    `${AI_ENGINE_BASE_URL}/integration/generate-referral`,
    init,
  )) as {
    hospital_url?: string;
    token?: string;
  };
  return data;
}

export interface AppointmentItem {
  _id: string;
  facility_name?: string;
  facility_type?: string;
  facility_phone?: string;
  facility_lat?: number;
  facility_lng?: number;
  reference_id?: string;
  status?: string;
  distance_km?: number | string;
  appointment_dt?: string;
}

export async function listAppointments(
  sessionId: string,
): Promise<AppointmentItem[]> {
  const data = (await fetchJson(
    `${AI_ENGINE_BASE_URL}/integration/appointments/${sessionId}`,
  )) as {
    appointments?: AppointmentItem[];
  };
  return data.appointments ?? [];
}

export async function cancelAppointment(
  appointmentId: string,
  sessionId: string,
): Promise<unknown> {
  const body = JSON.stringify({ session_id: sessionId });
  return fetchJson(
    `${AI_ENGINE_BASE_URL}/integration/appointments/${appointmentId}/cancel`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    },
  );
}

export async function registerFacility(
  data: Record<string, unknown>,
): Promise<{ facility_id?: string }> {
  const body = JSON.stringify(data);
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  const res = (await fetchJson(
    `${AI_ENGINE_BASE_URL}/registration/facility`,
    init,
  )) as { facility_id?: string };
  return res;
}

export async function adminListFacilities(): Promise<
  Array<Record<string, unknown>>
> {
  const data = (await fetchJson(
    `${AI_ENGINE_BASE_URL}/admin/facilities`,
  )) as Array<Record<string, unknown>>;
  return Array.isArray(data) ? data : [];
}

export async function adminRemoveFacility(id: string): Promise<unknown> {
  return fetchJson(`${AI_ENGINE_BASE_URL}/admin/facilities/${id}`, {
    method: "DELETE",
  });
}

export interface LocatedFix {
  lat: number;
  lng: number;
  label: string;
  accuracyM?: number;
  source: "gps" | "gps-refined" | "ip" | "default";
}

function gpsOnce(timeoutMs: number): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: timeoutMs,
      maximumAge: 0,
    });
  });
}

/** Best-effort reverse-geocode to a human label (Nominatim, no key needed). */
async function reverseLabel(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const j = (await res.json()) as {
      display_name?: string;
      address?: {
        suburb?: string;
        neighbourhood?: string;
        city?: string;
        town?: string;
        village?: string;
        state?: string;
      };
    };
    const a = j.address;
    const area =
      a?.suburb ?? a?.neighbourhood ?? a?.city ?? a?.town ?? a?.village ?? "";
    const state = a?.state ?? "";
    const short = [area, state].filter(Boolean).join(", ");
    if (short) return short;
    if (j.display_name) return j.display_name.split(",").slice(0, 3).join(",");
    return null;
  } catch {
    return null;
  }
}

function fmtLabel(lat: number, lng: number, extra?: string): string {
  const base = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  return extra ? `${base} · ${extra}` : base;
}

/**
 * High-accuracy location:
 * 1. GPS with enableHighAccuracy + maximumAge 0 (was: stale cache up to 60s, no high-accuracy flag).
 * 2. If the first fix is coarse (>100m), watch for up to 10s and keep the best fix.
 * 3. IP fallback (coarse, labelled as such), then Mumbai default.
 * The label carries accuracy + source so "not accurate" is visible, plus a
 * reverse-geocoded area name when reachable.
 */
export async function detectLocation(): Promise<LocatedFix> {
  if (typeof navigator !== "undefined" && navigator.geolocation) {
    try {
      const first = await gpsOnce(15000);
      let best = first;

      if ((first.coords.accuracy ?? 9999) > 100) {
        // Coarse fix — listen briefly for a refined one, keep the tightest.
        const refined = await new Promise<GeolocationPosition | null>(
          (resolve) => {
            const id = navigator.geolocation.watchPosition(
              (p) => {
                if (
                  (p.coords.accuracy ?? 9999) < (best.coords.accuracy ?? 9999)
                )
                  best = p;
                if ((best.coords.accuracy ?? 9999) <= 30) {
                  navigator.geolocation.clearWatch(id);
                  resolve(best);
                }
              },
              () => {},
              { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
            );
            setTimeout(() => {
              navigator.geolocation.clearWatch(id);
              resolve(best !== first ? best : null);
            }, 10000);
          },
        );
        if (refined) best = refined;
      }

      const { latitude, longitude, accuracy } = best.coords;
      const acc =
        typeof accuracy === "number" ? Math.round(accuracy) : undefined;
      const refinedTag = best !== first ? "gps-refined" : "gps";
      const area = await reverseLabel(latitude, longitude);
      const extra = `${area ?? "GPS"} · ±${acc ?? "?"}m`;
      return {
        lat: latitude,
        lng: longitude,
        label: fmtLabel(latitude, longitude, extra),
        accuracyM: acc,
        source: refinedTag as LocatedFix["source"],
      };
    } catch {
      // fall through to IP + default
    }
  }
  try {
    const res = await fetch("https://ipapi.co/json/");
    if (res.ok) {
      const j = (await res.json()) as {
        latitude?: number;
        longitude?: number;
        city?: string;
        region?: string;
      };
      if (typeof j.latitude === "number" && typeof j.longitude === "number") {
        const place = [j.city, j.region].filter(Boolean).join(", ");
        return {
          lat: j.latitude,
          lng: j.longitude,
          label: fmtLabel(j.latitude, j.longitude, `${place || "IP"} · coarse`),
          source: "ip",
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG,
    label: fmtLabel(DEFAULT_LAT, DEFAULT_LNG, "Default (Mumbai)"),
    source: "default",
  };
}

/* ─── Shared location context ───────────────────────────────────────────────
 * Chat, the nearby map and the dispatch console each used to run their own
 * `navigator.geolocation` call, so "the patient's real position" was resolved
 * up to three times per visit (three prompts, three slightly different fixes,
 * and none of them handed to the others). One resolve, published to whoever
 * subscribes; late subscribers get the fix synchronously.
 */

const locationListeners = new Set<(fix: LocatedFix) => void>();
let knownFix: LocatedFix | null = null;
let inFlight: Promise<LocatedFix> | null = null;

/** Last resolved fix, if any (null until the first resolve completes). */
export function getKnownLocation(): LocatedFix | null {
  return knownFix;
}

/** Publish a fix from any consumer (e.g. the map's own GPS prompt). */
export function publishLocation(fix: LocatedFix): void {
  knownFix = fix;
  for (const listener of locationListeners) {
    try {
      listener(fix);
    } catch {
      // one bad subscriber must not break the rest
    }
  }
}

/** Subscribe to location fixes. Fires immediately when one is already known. */
export function subscribeLocation(
  listener: (fix: LocatedFix) => void,
): () => void {
  if (knownFix) {
    try {
      listener(knownFix);
    } catch {
      /* ignore */
    }
  }
  locationListeners.add(listener);
  return () => {
    locationListeners.delete(listener);
  };
}

/**
 * Resolve the location at most once per page load. Concurrent callers share
 * the same promise, so mounting chat + map + dispatch together still costs a
 * single geolocation prompt.
 */
export function detectLocationOnce(): Promise<LocatedFix> {
  if (knownFix) return Promise.resolve(knownFix);
  if (!inFlight) {
    inFlight = detectLocation()
      .then((fix) => {
        publishLocation(fix);
        return fix;
      })
      .catch(() => {
        // detectLocation already degrades to IP → Mumbai; this only guards a
        // thrown fallback so a rejected promise can never be cached.
        const fallback: LocatedFix = {
          lat: DEFAULT_LAT,
          lng: DEFAULT_LNG,
          label: fmtLabel(DEFAULT_LAT, DEFAULT_LNG, "Default (Mumbai)"),
          source: "default",
        };
        publishLocation(fallback);
        return fallback;
      })
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}

/** Force a fresh resolve (new GPS read) and republish it. */
export function refreshLocation(): Promise<LocatedFix> {
  knownFix = null;
  inFlight = null;
  return detectLocationOnce();
}

/* ─── Open map stack (hackathon-friendly): OSM tiles + Nominatim + OSRM ───
 * Public Nominatim usage policy: max 1 request/second + attribution.
 * The throttle below enforces a minimum gap between search requests.
 * Always credit "© OpenStreetMap contributors" wherever the map is shown.
 */

export const NOMINATIM_MIN_INTERVAL_MS = 1100;
let lastNominatimAt = 0;

export interface PlaceResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

/** Throttled Nominatim place search (≥1.1s between requests per usage policy). */
export async function searchPlacesNominatim(
  query: string,
  lat: number,
  lng: number,
): Promise<PlaceResult[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const wait = NOMINATIM_MIN_INTERVAL_MS - (Date.now() - lastNominatimAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatimAt = Date.now();
  const url =
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1` +
    `&q=${encodeURIComponent(q)}&viewbox=${lng - 0.5},${lat + 0.5},${lng + 0.5},${lat - 0.5}&bounded=0`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  const data = (await res.json()) as Array<{
    place_id?: number;
    display_name?: string;
    lat?: string;
    lon?: string;
  }>;
  return (Array.isArray(data) ? data : [])
    .map((p, i) => ({
      id: `osm-${p.place_id ?? i}`,
      name: (p.display_name ?? "Unknown place")
        .split(",")
        .slice(0, 2)
        .join(","),
      address: p.display_name ?? "",
      lat: Number(p.lat ?? 0),
      lng: Number(p.lon ?? 0),
    }))
    .filter((p) => p.lat !== 0 && p.lng !== 0);
}

export interface RouteInfo {
  distanceKm: number;
  durationMin: number;
  geometry: { type: string; coordinates: number[][] };
  /** True when the numbers come from the straight-line fallback (OSRM down). */
  estimated?: boolean;
}

/** OSRM demo server (override with OSRM_BASE_URL for a self-hosted instance). */
const OSRM_BASE =
  (typeof process !== "undefined" && process.env.OSRM_BASE_URL) ||
  "https://router.project-osrm.org";

/** Plausible driving estimate when OSRM is unreachable: straight-line
 *  distance × road factor at an urban average speed. */
function straightRouteInfo(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): RouteInfo {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(s))) * 1.3;
  return {
    distanceKm: Math.round(km * 100) / 100,
    durationMin: Math.round(((km / 30) * 60) * 10) / 10,
    geometry: {
      type: "LineString",
      coordinates: [[fromLng, fromLat], [toLng, toLat]],
    },
    estimated: true,
  };
}

/** OSRM driving route between two points (demo server — fine for prototypes).
 *  Falls back to a straight-line estimate when the demo server is down. */
export async function fetchRouteOSRM(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): Promise<RouteInfo> {
  try {
    const url =
      `${OSRM_BASE}/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    const data = (await res.json()) as {
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: { coordinates: number[][] };
      }>;
    };
    const r = data.routes?.[0];
    if (!r?.geometry) throw new Error("No route found");
    return {
      distanceKm: (r.distance ?? 0) / 1000,
      durationMin: (r.duration ?? 0) / 60,
      geometry: { type: "LineString", coordinates: r.geometry.coordinates },
    };
  } catch {
    return straightRouteInfo(fromLat, fromLng, toLat, toLng);
  }
}
