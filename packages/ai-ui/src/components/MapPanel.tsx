"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { AppIcon } from "@/components/icon";
import {
  Ambulance,
  Building2,
  CircleCheck,
  Hospital,
  LocateFixed,
  MapPin,
  Microscope,
  Route as RouteIcon,
  Ruler,
  Search,
  Timer,
} from "lucide-react";
import { createRoot } from "react-dom/client";
import {
  DEFAULT_LAT,
  DEFAULT_LNG,
  FacilityItem,
  PlaceResult,
  RouteInfo,
  createSessionId,
  detectLocation,
  fetchNearbyFacilities,
  fetchRouteOSRM,
  searchPlacesNominatim,
  selectFacility,
} from "@swasthara/core/ai-engine";

declare global {
  interface Window {
    maplibregl?: any;
  }
}

const MAPLIBRE_JS = "https://cdn.jsdelivr.net/npm/maplibre-gl@4/dist/maplibre-gl.js";
const MAPLIBRE_CSS = "https://cdn.jsdelivr.net/npm/maplibre-gl@4/dist/maplibre-gl.css";
// Vector base map (no API key): OpenFreeMap styles are MapLibre-ready and
// restyleable — unlike OSM raster PNGs, which bake hospital symbols in.
// positron = plain/minimal (default); liberty = detailed.
const VECTOR_STYLES = {
  positron: "https://tiles.openfreemap.org/styles/positron",
  liberty: "https://tiles.openfreemap.org/styles/liberty",
} as const;
type VectorStyleKey = keyof typeof VECTOR_STYLES;
// Raster fallback if vector tiles are unreachable.
const OSM_TILES = ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"];
const RASTER_FALLBACK_STYLE = {
  version: 8,
  sources: {
    osm: { type: "raster", tiles: OSM_TILES, tileSize: 256, attribution: "© OpenStreetMap contributors" },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};
// OpenMapTiles POI classes we hide on the base map — we render our own pins.
const HIDDEN_POI_CLASSES = ["hospital", "clinic", "doctors", "dentist", "nursing_home", "veterinary"];

/** Hide the base map's own medical POI symbols (keep our custom pins only). */
function hideBaseMapMedicalPoi(map: any): void {
  try {
    const layers = map.getStyle()?.layers ?? [];
    layers.forEach((l: any) => {
      if (l["source-layer"] !== "poi") return;
      if (l.type !== "symbol" && l.type !== "circle") return;
      const parts: any[] = ["all"];
      const existing = map.getFilter(l.id);
      if (existing) parts.push(existing);
      parts.push(["!in", "class", ...HIDDEN_POI_CLASSES]);
      map.setFilter(l.id, parts);
    });
  } catch {
    // non-fatal: worst case the base map keeps its own medical symbols
  }
}

function loadMapLibre(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.maplibregl) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = MAPLIBRE_CSS;
      document.head.appendChild(link);
    }
    const existing = document.querySelector(`script[src="${MAPLIBRE_JS}"]`) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("maplibre failed")));
      return;
    }
    const s = document.createElement("script");
    s.src = MAPLIBRE_JS;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("maplibre failed"));
    document.head.appendChild(s);
  });
}

type LucideIconComp = ComponentType<{ size?: number | string; style?: CSSProperties; "aria-hidden"?: boolean | "true" | "false" }>;

/** Lucide marker pin (34x34 tile, 22px glyph) — preserves prior marker dimensions. */
function lucideMarkerEl(Icon: LucideIconComp, opts: { bg?: string; color?: string; highlight?: boolean } = {}): HTMLDivElement {
  const { bg = "#0c1322", color = "#fff", highlight = false } = opts;
  const el = document.createElement("div");
  el.style.cssText = `background:${bg};border:2px solid ${
    highlight ? "#164e63" : "rgba(12,19,34,.85)"
  };border-radius:12px;padding:5px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35);`;
  const host = document.createElement("div");
  host.style.cssText = "display:flex;align-items:center;justify-content:center;";
  el.appendChild(host);
  const root = createRoot(host);
  root.render(<Icon size={22} aria-hidden="true" style={{ color }} />);
  (el as unknown as { _lucideRoot?: ReturnType<typeof createRoot> })._lucideRoot = root;
  return el;
}

function unmountMarkerEl(el: Element | null | undefined): void {
  try {
    (el as unknown as { _lucideRoot?: { unmount: () => void } } | null | undefined)?._lucideRoot?.unmount();
  } catch {
    // ignore
  }
}

const FACILITY_MARKER: Record<string, { Icon: LucideIconComp; bg: string; color: string }> = {
  hospital: { Icon: Hospital, bg: "#fee2e2", color: "#dc2626" },
  clinic: { Icon: Building2, bg: "#dbeafe", color: "#2563eb" },
  lab: { Icon: Microscope, bg: "#ecfeff", color: "#0891b2" },
  ambulance: { Icon: Ambulance, bg: "#fef3c7", color: "#b45309" },
};

function facilityMarkerEl(type: string): HTMLDivElement {
  const m = FACILITY_MARKER[type] ?? FACILITY_MARKER.hospital;
  return lucideMarkerEl(m.Icon, { bg: m.bg, color: m.color });
}

const FILTERS = [
  { key: "hospital", label: "Hospitals", Icon: Hospital },
  { key: "clinic", label: "Clinics", Icon: Building2 },
  { key: "lab", label: "Labs", Icon: Microscope },
  { key: "ambulance", label: "Ambulances", Icon: Ambulance },
];

interface Destination {
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  kind: string;
}

export default function MapPanel({ nearbyHref }: { nearbyHref?: string }) {
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [label, setLabel] = useState("Detecting…");
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [ambulances, setAmbulances] = useState<FacilityItem[]>([]);
  const [active, setActive] = useState<Set<string>>(new Set(["hospital", "clinic", "lab", "ambulance"]));
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Loading map…");
  const [locating, setLocating] = useState(false);
  const [offline, setOffline] = useState(false);
  const [toast, setToast] = useState("");
  const [sessionId, setSessionId] = useState("");
  // Nominatim search (throttled to ≤1 req/s per usage policy — see lib/ai-engine.ts)
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  // OSRM routing
  const [destination, setDestination] = useState<Destination | null>(null);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [routing, setRouting] = useState(false);
  // Ambulance tracking (delivery-tracking analog: marker animates along the route)
  const [tracking, setTracking] = useState<{ ambId: string; ambName: string; pct: number; etaMin: number } | null>(null);

  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);
  const destMarkerRef = useRef<any>(null);
  const trackMarkerRef = useRef<any>(null);
  const trackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showToast = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 3200);
  }, []);

  const load = useCallback(async (la: number, ln: number) => {
    setStatus("Searching nearby facilities…");
    const { facilities: facs, offline: off } = await fetchNearbyFacilities(la, ln, 10, 5);
    setFacilities(facs);
    setOffline(off);
    setStatus(
      off
        ? "Backend unreachable — start the AI engine to load live facilities"
        : `${facs.length} facilities found near you`
    );
  }, []);

  // locate once (client-only → SSR-safe). High-accuracy GPS first,
  // coarse fixes get refined via watch (see lib/ai-engine.ts).
  useEffect(() => {
    setSessionId(createSessionId());
    setLocating(true);
    detectLocation().then((l) => {
      setLat(l.lat);
      setLng(l.lng);
      setLabel(l.label);
      setLocating(false);
      void load(l.lat, l.lng);
    });
  }, [load]);

  const refreshLocation = useCallback(() => {
    setLocating(true);
    setStatus("Locating… (high-accuracy GPS)");
    detectLocation().then((l) => {
      setLat(l.lat);
      setLng(l.lng);
      setLabel(l.label);
      setLocating(false);
      void load(l.lat, l.lng);
    });
  }, [load]);

  // init MapLibre map with vector tiles (restyleable — no baked-in symbols)
  // Lazy-mounted: only initialised once the map section scrolls into view.
  const [baseStyle, setBaseStyle] = useState<VectorStyleKey>("positron");
  const routeRef = useRef<RouteInfo | null>(null);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);
  useEffect(() => {
    const el = mapWrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setMapVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMapVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!mapVisible) return;
    let cancelled = false;
    loadMapLibre()
      .then(() => {
        if (cancelled || !mapEl.current || !window.maplibregl || mapRef.current) return;
        const map = new window.maplibregl.Map({
          container: mapEl.current,
          style: VECTOR_STYLES.positron,
          center: [lng, lat],
          zoom: 13,
          attributionControl: { compact: true },
        });
        map.addControl(new window.maplibregl.NavigationControl(), "top-right");
        // setStyle() wipes custom sources — re-apply our guards + route line.
        const reapplyStyleGuards = () => {
          hideBaseMapMedicalPoi(map);
          const r = routeRef.current;
          if (r && !map.getSource("ai-route")) {
            map.addSource("ai-route", {
              type: "geojson",
              data: { type: "Feature", properties: {}, geometry: r.geometry },
            });
            map.addLayer({
              id: "ai-route",
              type: "line",
              source: "ai-route",
              paint: { "line-color": "#38bdf8", "line-width": 4 },
            });
          }
        };
        map.on("load", () => {
          reapplyStyleGuards();
          setStatus("Map ready — vector tiles");
        });
        map.on("styledata", reapplyStyleGuards);
        let fellBack = false;
        map.on("error", () => {
          // Only fall back when the style itself failed (not on single-tile blips).
          if (fellBack || map.isStyleLoaded()) return;
          fellBack = true;
          try {
            map.setStyle(RASTER_FALLBACK_STYLE);
            setStatus("Vector tiles unreachable — OSM raster fallback");
          } catch {
            // ignore
          }
        });
        userMarkerRef.current = new window.maplibregl.Marker({ element: lucideMarkerEl(LocateFixed, { bg: "#164e63", color: "#fff", highlight: true }) })
          .setLngLat([lng, lat])
          .setPopup(new window.maplibregl.Popup().setText("You are here"))
          .addTo(map);
        mapRef.current = map;
        setStatus("Loading vector tiles…");
      })
      .catch(() => setStatus("MapLibre CDN failed — list view still works below."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapVisible]);

  // base-map style switch (styledata guard above re-hides medical POIs + route)
  useEffect(() => {
    mapRef.current?.setStyle(VECTOR_STYLES[baseStyle]);
  }, [baseStyle]);

  // keep view centred + move the "you are here" pin when GPS resolves.
  // (Previously the pin stayed frozen at the Mumbai default.)
  useEffect(() => {
    mapRef.current?.setCenter([lng, lat]);
    userMarkerRef.current?.setLngLat([lng, lat]);
  }, [lat, lng]);

  // facility + ambulance markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.maplibregl) return;
    markersRef.current.forEach((m) => {
      try {
        unmountMarkerEl(m.getElement?.());
      } catch {
        // ignore
      }
      m.remove();
    });
    markersRef.current = [];
    [...facilities, ...ambulances]
      .filter(
        (f) =>
          active.has(f.type) &&
          (!query || f.name.toLowerCase().includes(query.toLowerCase()) || (f.address || "").toLowerCase().includes(query.toLowerCase()))
      )
      .forEach((f) => {
        const marker = new window.maplibregl.Marker({ element: facilityMarkerEl(f.type) })
          .setLngLat([f.lng, f.lat])
          .setPopup(
            new window.maplibregl.Popup({ offset: 20 }).setHTML(
              `<strong>${f.name}</strong><br>${f.type} · ${f.dist ?? "?"} km<br>${f.phone || ""}`
            )
          )
          .addTo(map);
        markersRef.current.push(marker);
      });
  }, [facilities, ambulances, active, query]);

  // debounced Nominatim search (extra 800ms debounce on top of the 1.1s throttle)
  useEffect(() => {
    if (searchQuery.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      searchPlacesNominatim(searchQuery, lat, lng)
        .then(setSearchResults)
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false));
    }, 800);
    return () => clearTimeout(t);
  }, [searchQuery, lat, lng]);

  // OSRM route when destination changes
  useEffect(() => {
    const map = mapRef.current;
    if (destMarkerRef.current) {
      try {
        unmountMarkerEl(destMarkerRef.current.getElement?.());
      } catch {
        // ignore
      }
      destMarkerRef.current.remove();
    }
    destMarkerRef.current = null;
    if (!destination) {
      setRoute(null);
      if (map?.getLayer("ai-route")) {
        map.removeLayer("ai-route");
        map.removeSource("ai-route");
      }
      return;
    }
    if (map && window.maplibregl) {
      destMarkerRef.current = new window.maplibregl.Marker({ element: lucideMarkerEl(MapPin, { bg: "#164e63", color: "#fff", highlight: true }) })
        .setLngLat([destination.lng, destination.lat])
        .setPopup(new window.maplibregl.Popup().setText(destination.name))
        .addTo(map);
      map.flyTo({ center: [destination.lng, destination.lat], zoom: 14 });
    }
    setRouting(true);
    fetchRouteOSRM(lat, lng, destination.lat, destination.lng)
      .then((r) => {
        setRoute(r);
        const m = mapRef.current;
        if (m) {
          const geo = { type: "Feature", properties: {}, geometry: r.geometry };
          if (m.getSource("ai-route")) {
            (m.getSource("ai-route") as any).setData(geo);
          } else {
            m.addSource("ai-route", { type: "geojson", data: geo });
            m.addLayer({ id: "ai-route", type: "line", source: "ai-route", paint: { "line-color": "#38bdf8", "line-width": 4 } });
          }
        }
      })
      .catch(() => {
        setRoute(null);
        showToast("OSRM routing failed for this destination");
      })
      .finally(() => setRouting(false));
  }, [destination, lat, lng, showToast]);

  // stop tracking on unmount
  useEffect(() => {
    return () => {
      if (trackTimerRef.current) clearInterval(trackTimerRef.current);
    };
  }, []);

  const stopTracking = useCallback(() => {
    if (trackTimerRef.current) clearInterval(trackTimerRef.current);
    trackTimerRef.current = null;
    if (trackMarkerRef.current) {
      try {
        unmountMarkerEl(trackMarkerRef.current.getElement?.());
      } catch {
        // ignore
      }
      trackMarkerRef.current.remove();
    }
    trackMarkerRef.current = null;
    setTracking(null);
  }, []);

  const toggle = (key: string) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const onSelect = async (fac: FacilityItem) => {
    showToast(`Selected ${fac.name}`);
    try {
      await selectFacility({ session_id: sessionId, facility: fac, triage_level: 4 });
      showToast(`${fac.name} notified (appointment flow)`);
    } catch {
      showToast("Backend unreachable — selection kept locally");
    }
  };

  const onRouteTo = (d: Destination) => {
    stopTracking();
    setDestination(d);
  };

  /** Delivery-tracking analog: animate an ambulance along the OSRM route. */
  const onTrackAmbulance = () => {
    const map = mapRef.current;
    if (!route || !window.maplibregl || !map) {
      showToast("Set a destination route first");
      return;
    }
    stopTracking();
    const amb = ambulances.find((a) => a.status !== "dispatched") ?? ambulances[0];
    if (!amb) {
      showToast("No ambulances available — dispatch one from /ai/ambulance");
      return;
    }
    setAmbulances((prev) => prev.map((a) => (a.id === amb.id ? { ...a, status: "dispatched" } : a)));
    const coords = route.geometry.coordinates;
    const totalMin = Math.max(route.durationMin, 1);
    // animate the full trip in ~60s wall-clock for demo purposes
    const steps = 120;
    let i = 0;
    trackMarkerRef.current = new window.maplibregl.Marker({ element: lucideMarkerEl(Ambulance, { bg: "#fef3c7", color: "#b45309", highlight: true }) })
      .setLngLat(coords[0] as [number, number])
      .setPopup(new window.maplibregl.Popup().setText(`${amb.name} — en route`))
      .addTo(map);
    setTracking({ ambId: amb.id, ambName: amb.name, pct: 0, etaMin: totalMin });
    trackTimerRef.current = setInterval(() => {
      i += 1;
      const idx = Math.min(Math.floor((i / steps) * coords.length), coords.length - 1);
      trackMarkerRef.current?.setLngLat(coords[idx] as [number, number]);
      const pct = Math.round((i / steps) * 100);
      setTracking({ ambId: amb.id, ambName: amb.name, pct, etaMin: totalMin * (1 - i / steps) });
      if (i >= steps) {
        stopTracking();
        setTracking({ ambId: amb.id, ambName: amb.name, pct: 100, etaMin: 0 });
        showToast(`${amb.name} arrived at ${destination?.name ?? "destination"}`);
        setAmbulances((prev) => prev.map((a) => (a.id === amb.id ? { ...a, status: "available" } : a)));
      }
    }, 500);
  };

  const filtered = [...facilities, ...ambulances].filter(
    (f) =>
      active.has(f.type) &&
      (!query || f.name.toLowerCase().includes(query.toLowerCase()) || (f.address || "").toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div>
      <div className="ai-hdr">
        <h1>Facilities Map</h1>
        <p>
          Vector tiles + MapLibre + Nominatim + OSRM · {label} · {status} {offline && "(backend offline)"}
        </p>
        {nearbyHref && (
          <p style={{ marginTop: 8 }}>
            <a href={nearbyHref} className="ai-btn">
              Try the new Nearby Healthcare (Leaflet + live OSM data) →
            </a>
          </p>
        )}
      </div>

      <div className="ai-row" style={{ marginBottom: 12 }}>
        <div style={{ position: "relative", maxWidth: 280, width: "100%" }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
          />
          <input
            className="ai-input"
            style={{ maxWidth: 280, paddingLeft: 34 }}
            placeholder="Filter loaded facilities…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {FILTERS.map((f) => (
          <button key={f.key} className={`ai-btn ai-chip ${active.has(f.key) ? "" : "ai-btn-ghost"}`} aria-pressed={active.has(f.key)} onClick={() => toggle(f.key)}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <f.Icon size={16} aria-hidden="true" />
              {f.label}
            </span>
          </button>
        ))}
        <button className="ai-btn ai-btn-ghost" onClick={() => void load(lat, lng)}>
          ↻ Reload nearby
        </button>
        <button className="ai-btn ai-btn-ghost" onClick={refreshLocation} disabled={locating}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <LocateFixed size={16} aria-hidden="true" />
            {locating ? "Locating…" : "Refresh my location"}
          </span>
        </button>
        <button
          className={`ai-btn ${baseStyle === "positron" ? "" : "ai-btn-ghost"}`}
          onClick={() => setBaseStyle("positron")}
        >
          ▦ Plain
        </button>
        <button
          className={`ai-btn ${baseStyle === "liberty" ? "" : "ai-btn-ghost"}`}
          onClick={() => setBaseStyle("liberty")}
        >
          ▦ Detailed
        </button>
      </div>
      <p className="ai-kv" style={{ marginBottom: 12 }}>
        {locating
          ? "Waiting for a high-accuracy GPS fix — stay outdoors / near a window for best results."
          : "Tip: allow location permission + high accuracy. IP/Default fixes are coarse (city-level)."}
      </p>

      {/* Nominatim location search (≤1 req/s) */}
      <div className="ai-panel">
        <label className="ai-label">Location search (Nominatim — throttled to 1 req/s)</label>
        <div style={{ position: "relative" }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
          />
          <input
            className="ai-input"
            style={{ paddingLeft: 34 }}
            placeholder="Search any place, e.g. 'Bandra station'…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {searching && <p className="ai-muted">Searching…</p>}
        {searchResults.map((p) => (
          <div key={p.id} className="ai-fac">
            <div className="ai-row" style={{ justifyContent: "space-between" }}>
              <strong>{p.name}</strong>
              <span className="ai-kv">
                {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
              </span>
            </div>
            <div className="ai-kv">{p.address}</div>
            <div className="ai-row" style={{ marginTop: 8 }}>
              <button
                className="ai-btn"
                onClick={() => onRouteTo({ name: p.name, address: p.address, lat: p.lat, lng: p.lng, kind: "search" })}
              >
                Route here
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Facility LIST first — map lazy-mounts below when scrolled into view */}
      <div className="ai-panel ai-list" style={{ marginTop: 14 }}>
        <h3>
          Nearby facilities <span className="ai-kv">({filtered.length} shown)</span>
        </h3>
        {filtered.length === 0 && (
          <p className="ai-muted">
            {locating || status === "Searching nearby facilities…"
              ? "Locating you and loading nearby facilities…"
              : offline
                ? "No facilities loaded — the AI engine backend is unreachable."
                : "No facilities match the current filters."}
          </p>
        )}
        {filtered.map((f) => (
          <div key={`${f.type}-${f.id}`} className="ai-fac">
            <div className="ai-row" style={{ justifyContent: "space-between" }}>
              <strong style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {f.type === "hospital" ? (
                  <AppIcon name="hospital" size={18} tile={32} />
                ) : f.type === "clinic" ? (
                  <AppIcon name="clinic" size={18} tile={32} />
                ) : (
                  f.type === "lab" ? "" : ""
                )}{" "}
                {f.name}
              </strong>
              <span className="ai-kv">
                {f.dist ?? "?"} km · ~{f.wait ?? "?"} min · ⭐ {f.rating ?? "—"}
              </span>
            </div>
            <div className="ai-kv">
              {f.address} · {f.phone}
              {f.spec && f.spec.length > 0 ? ` · ${f.spec.slice(0, 4).join(", ")}` : ""}
            </div>
            <div className="ai-row" style={{ marginTop: 8 }}>
              <div className="ai-fac-actions">
                {f.lat !== 0 && (
                  <a
                    className="ai-btn"
                    href={`https://www.openstreetmap.org/?mlat=${f.lat}&mlon=${f.lng}#map=16/${f.lat}/${f.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Directions
                  </a>
                )}
                {f.phone && (
                  <a className="ai-btn ai-btn-ghost" href={`tel:${f.phone.replace(/\s/g, "")}`}>
                    Call
                  </a>
                )}
                <button className="ai-btn ai-btn-ghost" onClick={() => void onSelect(f)}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <CircleCheck size={16} aria-hidden="true" />
                    Select
                  </span>
                </button>
                {f.lat !== 0 && (
                  <button
                    className="ai-btn ai-btn-ghost"
                    onClick={() =>
                      onRouteTo({ name: f.name, address: f.address ?? "", lat: f.lat, lng: f.lng, phone: f.phone, kind: f.type })
                    }
                  >
                    Route
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div ref={mapWrapRef} className="ai-map-wrap">
        {mapVisible ? (
          <div ref={mapEl} className="ai-map" role="application" aria-label="Facilities map" />
        ) : (
          <div className="ai-map-lazy" role="status">
            Loading map…
          </div>
        )}
      </div>
      <p className="ai-kv" style={{ marginTop: 6 }}>
        Vector tiles: OpenFreeMap · © OpenStreetMap contributors · © OpenMapTiles · Search: Nominatim (≤1 req/s) · Routing: OSRM demo server
      </p>

      {/* Route panel */}
      {destination && (
        <div className="ai-panel" style={{ marginTop: 14 }}>
          <div className="ai-row" style={{ justifyContent: "space-between" }}>
            <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <RouteIcon size={16} aria-hidden="true" />
              Route → {destination.name}
            </h3>
            <button
              className="ai-btn ai-btn-ghost"
              onClick={() => {
                stopTracking();
                setDestination(null);
              }}
            >
              ✕ Clear
            </button>
          </div>
          {routing && <p className="ai-muted">Computing OSRM route…</p>}
          {route && !routing && (
            <p className="ai-muted" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <Ruler size={16} aria-hidden="true" />
              {route.distanceKm.toFixed(1)} km · <Timer size={16} aria-hidden="true" /> ~{Math.round(route.durationMin)} min driving
              {route.estimated && (
                <span
                  className="ai-badge"
                  style={{ background: "#fef3c7", color: "#92400e", padding: "1px 6px", borderRadius: 6, fontSize: 11 }}
                >
                  est. straight line
                </span>
              )}
            </p>
          )}
          <div className="ai-row" style={{ marginTop: 8 }}>
            <button className="ai-btn" disabled={!route || (tracking !== null && tracking.pct < 100)} onClick={onTrackAmbulance}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Ambulance size={16} aria-hidden="true" />
                Track ambulance on this route
              </span>
            </button>
            {tracking && tracking.pct < 100 && (
              <button className="ai-btn ai-btn-ghost" onClick={stopTracking}>
                Stop tracking
              </button>
            )}
          </div>
          {tracking && (
            <p className="ai-muted" style={{ marginTop: 8 }}>
              {tracking.pct >= 100
                ? `${tracking.ambName} arrived`
                : `${tracking.ambName}: ${tracking.pct}% · ETA ~${tracking.etaMin.toFixed(0)} min`}
            </p>
          )}
        </div>
      )}

      {toast && <div className="ai-toast" role="status" aria-live="polite">{toast}</div>}
    </div>
  );
}
