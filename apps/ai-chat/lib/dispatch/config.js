// Central configuration. Everything is env-overridable; defaults run the
// prototype around Bandra/Mumbai (same defaults as the ai-chat nearby page).

const num = (v, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

export const config = {
  // City the simulated fleet patrols.
  city: {
    name: process.env.CITY_NAME || "Mumbai (Bandra)",
    lat: num(process.env.CITY_LAT, 19.076),
    lng: num(process.env.CITY_LNG, 72.8777),
  },

  // Free public routing demo server (override with a self-hosted OSRM).
  osrmBaseUrl: (process.env.OSRM_BASE_URL || "https://router.project-osrm.org").replace(/\/$/, ""),
  // Overpass for live hospital search around a patient (seed fallback below).
  overpassUrl: process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter",

  tickMs: num(process.env.TICK_MS, 2000), // GPS push cadence
  // Simulation clock multiplier: 15× means a 6-minute real drive plays out
  // in ~24s so the demo is watchable. Displayed ETAs stay real-world OSRM
  // minutes; the UI labels the speed-up honestly.
  simSpeed: num(process.env.SIM_SPEED, 15),

  fleetSize: num(process.env.FLEET_SIZE, 8),
  h3Resolution: num(process.env.H3_RESOLUTION, 7), // ~5.2 km² cells
  searchMaxRadiusKm: num(process.env.SEARCH_RADIUS_KM, 20),

  // Seeded hospitals (real names/coords, Bandra–Juhu corridor). If Overpass
  // is unreachable these are used as-is; when it answers, real OSM hospitals
  // near the patient are merged in (see hospitals.js).
  hospitals: [
    { id: "HOSP-01", name: "Lilavati Hospital, Bandra West", lat: 19.0507, lng: 72.829 },
    { id: "HOSP-02", name: "Holy Family Hospital, Bandra West", lat: 19.0605, lng: 72.8365 },
    { id: "HOSP-03", name: "Hinduja Hospital, Mahim", lat: 19.0296, lng: 72.8383 },
    { id: "HOSP-04", name: "S.L. Raheja Hospital, Mahim", lat: 19.028, lng: 72.844 },
    { id: "HOSP-05", name: "Bhabha Hospital, Bandra East", lat: 19.0563, lng: 72.8505 },
    { id: "HOSP-06", name: "Nanavati Max Hospital, Vile Parle", lat: 19.0958, lng: 72.8375 },
    { id: "HOSP-07", name: "Cooper Hospital, Juhu", lat: 19.1075, lng: 72.829 },
    { id: "HOSP-08", name: "Kokilaben Hospital, Four Bungalows", lat: 19.1308, lng: 72.8268 },
  ],

  // Simulated traffic slow zones (bounding boxes). One starts active so the
  // slowdown + reroute behaviour is visible immediately.
  trafficZones: [
    {
      id: "TZ-1",
      name: "SV Road – Bandra West",
      bbox: { minLat: 19.052, maxLat: 19.075, minLng: 72.826, maxLng: 72.844 },
      speedFactor: 0.35,
      active: true,
    },
    {
      id: "TZ-2",
      name: "Western Express Highway",
      bbox: { minLat: 19.062, maxLat: 19.115, minLng: 72.848, maxLng: 72.862 },
      speedFactor: 0.45,
      active: false,
    },
    {
      id: "TZ-3",
      name: "Bandra–Kurla Link Road",
      bbox: { minLat: 19.058, maxLat: 19.074, minLng: 72.862, maxLng: 72.89 },
      speedFactor: 0.4,
      active: false,
    },
  ],
};
