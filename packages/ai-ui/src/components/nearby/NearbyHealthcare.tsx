"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  LocateFixed,
  Play,
  Route as RouteIcon,
  Search,
  Siren,
  Square,
  X,
} from "lucide-react";
import {
  searchPlacesNominatim,
  detectLocationOnce,
  type PlaceResult,
} from "@swasthara/core/ai-engine";
import LocationStatus, { type LocStatus } from "./LocationStatus";
import HealthcareFilters, {
  type SortMode,
  type TypeFilter,
} from "./HealthcareFilters";
import HealthcareCard from "./HealthcareCard";
import type { SearchedPlacePin } from "./HealthcareMap";
import { Skeleton } from "@/components/ui/skeleton";
import type { HealthcareResult, NearbyResponse } from "../../lib/healthcare";

const HealthcareMap = dynamic(() => import("./HealthcareMap"), {
  ssr: false,
  loading: () => (
    <div
      className="ai-map"
      role="status"
      aria-label="Loading map"
      style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}
    >
      <Skeleton style={{ height: 22, width: "35%" }} />
      <Skeleton style={{ flex: 1, borderRadius: 10 }} />
      <div style={{ display: "flex", gap: 8 }}>
        <Skeleton style={{ height: 34, width: 110, borderRadius: 10 }} />
        <Skeleton style={{ height: 34, width: 110, borderRadius: 10 }} />
        <Skeleton style={{ height: 34, width: 110, borderRadius: 10 }} />
      </div>
    </div>
  ),
});

interface Coords {
  lat: number;
  lon: number;
  accuracyM?: number | null;
}

interface ActiveRouteSummary {
  facilityId: string;
  facilityName: string;
  roadKm?: number | null;
  etaMin?: number | null;
  /** True when routing fell back to a straight-line estimate (OSRM down). */
  estimated?: boolean;
  coords: number[][];
}

const ETA_BATCH_LIMIT = 20;
/** Full cap — the server widens the footprint on its own when empty
 * (~3.5 → ~11 → ~27 → 50 km), so the client just asks for the max. */
const SEARCH_RADIUS_M = 50000;
const TOP_PER_TYPE = 5;
/** Client memo TTL — GPS jitter used to bust the key on every other fix. */
const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;

const widenNoteFor = (km: number) =>
  `Nothing found close by — the search widened automatically to ${km} km.`;

export default function NearbyHealthcare() {
  const [loc, setLoc] = useState<LocStatus>({ state: "idle" });
  const [gpsCoords, setGpsCoords] = useState<Coords | null>(null);
  const [searchedPlace, setSearchedPlace] = useState<{
    lat: number;
    lon: number;
    label: string;
  } | null>(null);

  // Nominatim search state
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<PlaceResult[]>([]);
  const [searchingPlace, setSearchingPlace] = useState(false);

  // Keyword filter for loaded facilities
  const [keyword, setKeyword] = useState("");

  const [results, setResults] = useState<HealthcareResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  /** Set when the server had to serve its last snapshot (Overpass down). */
  const [staleNote, setStaleNote] = useState("");
  /** Radius (km) the server actually searched — it widens on its own when empty. */
  const [searchedKm, setSearchedKm] = useState<number | null>(null);
  /** True when the server expanded the search footprint before answering. */
  const [widened, setWidened] = useState(false);
  const [type, setType] = useState<TypeFilter>("all");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [sort, setSort] = useState<SortMode>("nearest");
  const [ambulanceMode, setAmbulanceMode] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [facilityPanelOpen, setFacilityPanelOpen] = useState(false);
  const [routingId, setRoutingId] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState<ActiveRouteSummary | null>(
    null,
  );
  const [routeError, setRouteError] = useState("");
  const [loadingEtas, setLoadingEtas] = useState(false);

  // Optional secondary route animation state
  const [simulating, setSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);

  const cacheRef = useRef(
    new Map<
      string,
      { at: number; results: HealthcareResult[]; km: number; widened: boolean }
    >(),
  );
  const searchAbort = useRef<AbortController | null>(null);
  const etaAbort = useRef<AbortController | null>(null);
  /** True once the user explicitly picked a search place: a late-arriving
   * GPS fix must not wipe that choice (it used to reset the origin and
   * abort the place's search mid-flight). */
  const userSearched = useRef(false);
  const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Active search origin: searched place if chosen, otherwise detected GPS
  const activeOrigin = useMemo<Coords | null>(() => {
    if (searchedPlace) {
      return {
        lat: searchedPlace.lat,
        lon: searchedPlace.lon,
        accuracyM: null,
      };
    }
    return gpsCoords;
  }, [searchedPlace, gpsCoords]);

  const stopAnimation = useCallback(() => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setSimulating(false);
    setSimStep(0);
  }, []);

  const clearRoute = useCallback(() => {
    stopAnimation();
    setActiveRoute(null);
    setRouteError("");
  }, [stopAnimation]);

  const cacheKey = (lat: number, lon: number) =>
    `${lat.toFixed(3)},${lon.toFixed(3)}`;

  const fetchResults = useCallback(async (lat: number, lon: number) => {
    const key = cacheKey(lat, lon);
    const cached = cacheRef.current.get(key);
    if (cached && Date.now() - cached.at < CLIENT_CACHE_TTL_MS) {
      setSearchError("");
      setStaleNote("");
      setResults(cached.results);
      setSearchedKm(cached.km);
      setWidened(cached.widened);
      return;
    }
    searchAbort.current?.abort();
    const ctrl = new AbortController();
    searchAbort.current = ctrl;
    setSearching(true);
    setSearchError("");
    try {
      const res = await fetch(
        `/api/nearby-healthcare?lat=${lat}&lon=${lon}&radius=${SEARCH_RADIUS_M}`,
        { signal: ctrl.signal },
      );
      const data = (await res.json()) as NearbyResponse & { message?: string };
      if (searchAbort.current !== ctrl) return; // superseded mid-read
      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            "Healthcare search is temporarily unavailable. Please try again.",
        );
      }
      // Bound the memo: unbounded growth over a long session.
      if (cacheRef.current.size > 40) {
        const oldest = cacheRef.current.keys().next().value;
        if (oldest !== undefined) cacheRef.current.delete(oldest);
      }
      cacheRef.current.set(key, {
        at: Date.now(),
        results: data.results,
        km: Math.round((data.radius || 0) / 1000),
        widened: data.widened === true,
      });
      setResults(data.results);
      setSearchedKm(Math.round((data.radius || 0) / 1000));
      setWidened(data.widened === true);
      setStaleNote(
        data.stale
          ? `Live OpenStreetMap search is unavailable right now — showing the last snapshot${
              data.staleAt
                ? ` from ${new Date(data.staleAt).toLocaleString()}`
                : ""
            }. Distances are still exact; facility hours may have changed.`
          : "",
      );
    } catch (e: any) {
      // A superseded request must not touch state — only the one still
      // current may report (an abort here means a newer search took over).
      if (searchAbort.current !== ctrl) return;
      if (e?.name !== "AbortError") {
        setSearchError(
          e?.message ||
            "Healthcare search is temporarily unavailable. Please try again.",
        );
        setStaleNote("");
        setWidened(false);
        setSearchedKm(null);
        setResults([]);
      }
    } finally {
      // Only the current request may clear the spinner: an aborted one
      // finishing early would otherwise hide the loading state of the
      // search that replaced it and flash a premature "nothing found".
      if (searchAbort.current === ctrl) setSearching(false);
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setLoc({
        state: "error",
        message: "Geolocation is not supported by this browser.",
      });
      return;
    }
    setLoc({ state: "detecting" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: pos.coords.accuracy ?? null,
        };
        setGpsCoords(c);
        setLoc({ state: "ready" });
        // A place search made while we waited wins over the GPS fix.
        if (userSearched.current) return;
        setSearchedPlace(null);
        clearRoute();
        void fetchResults(c.lat, c.lon);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLoc({ state: "denied" });
        } else {
          setLoc({
            state: "error",
            message: "Unable to determine your location. Please try again.",
          });
        }
      },
      // maximumAge lets an existing fix answer instantly instead of waiting on
      // a fresh high-accuracy fix (which gated the whole search for up to 30s).
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }, [clearRoute, fetchResults]);

  // Shared resolve: the map adopts the same location fix the chat and the
  // dispatch console use (one geolocation prompt per page load). Falls back
  // to an explicit GPS request only when no fix could be resolved.
  useEffect(() => {
    let cancelled = false;
    detectLocationOnce()
      .then((fix) => {
        if (cancelled || fix.source === "default") return;
        setGpsCoords({
          lat: fix.lat,
          lon: fix.lng,
          accuracyM: fix.accuracyM ?? null,
        });
        setLoc({ state: "ready" });
        // A place search made while we waited wins over the GPS fix.
        if (userSearched.current) return;
        setSearchedPlace(null);
        void fetchResults(fix.lat, fix.lng);
      })
      .catch(() => {
        requestLocation();
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced Nominatim place search (≤1 req/s handled by searchPlacesNominatim)
  useEffect(() => {
    const trimmed = placeQuery.trim();
    if (trimmed.length < 3) {
      setPlaceResults([]);
      setSearchingPlace(false);
      return;
    }
    setSearchingPlace(true);
    const t = setTimeout(() => {
      const biasLat = activeOrigin?.lat ?? 19.076;
      const biasLon = activeOrigin?.lon ?? 72.8777;
      searchPlacesNominatim(trimmed, biasLat, biasLon)
        .then(setPlaceResults)
        .catch(() => setPlaceResults([]))
        .finally(() => setSearchingPlace(false));
    }, 800);
    return () => clearTimeout(t);
  }, [placeQuery, activeOrigin?.lat, activeOrigin?.lon]);

  const handleSelectPlace = useCallback(
    (p: PlaceResult) => {
      const label =
        p.name || p.address || `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
      userSearched.current = true;
      setSearchedPlace({ lat: p.lat, lon: p.lng, label });
      setPlaceResults([]);
      setPlaceQuery(label);
      setSelectedId(null);
      setExpandedId(null);
      clearRoute();
      setLoc({ state: "ready" });
      void fetchResults(p.lat, p.lng);
    },
    [clearRoute, fetchResults],
  );

  const handleUseGps = useCallback(() => {
    userSearched.current = false;
    setSearchedPlace(null);
    setPlaceQuery("");
    setPlaceResults([]);
    clearRoute();
    if (gpsCoords) {
      setLoc({ state: "ready" });
      void fetchResults(gpsCoords.lat, gpsCoords.lon);
    } else {
      requestLocation();
    }
  }, [clearRoute, fetchResults, gpsCoords, requestLocation]);

  /** Closest top 5 after filters & keyword match. In "all" mode the list is
   * the globally closest 5 (not 5 per category), matching what the patient
   * needs to see first: the nearest help. A specific type still gets its own
   * top 5. */
  const groups = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const order: TypeFilter[] =
      type === "all" ? ["hospital", "clinic", "pharmacy", "blood"] : [type];
    const perType = order
      .map((t) => {
        let list = results.filter((r) => {
          if (r.type !== t) return false;
          if (emergencyOnly && r.emergency !== true) return false;
          if (q) {
            const hay = `${r.name} ${r.address ?? ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        if (ambulanceMode) {
          list = [...list].sort((a, b) => {
            const aE = a.emergency === true ? 0 : 1;
            const bE = b.emergency === true ? 0 : 1;
            if (aE !== bE) return aE - bE;
            return a.distanceKm - b.distanceKm;
          });
        } else if (sort === "eta") {
          list = [...list].sort((a, b) => {
            if (a.etaMin == null && b.etaMin == null)
              return a.distanceKm - b.distanceKm;
            if (a.etaMin == null) return 1;
            if (b.etaMin == null) return -1;
            return a.etaMin - b.etaMin;
          });
        } else {
          list = [...list].sort((a, b) => a.distanceKm - b.distanceKm);
        }
        return { type: t, items: list };
      })
      .filter((g) => g.items.length > 0);

    if (type !== "all") {
      return perType.map((g) => ({ ...g, items: g.items.slice(0, TOP_PER_TYPE) }));
    }
    // "all" → the closest TOP_PER_TYPE overall, regrouped by their category.
    const closest = perType
      .flatMap((g) => g.items)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, TOP_PER_TYPE);
    const byType = new Map<TypeFilter, HealthcareResult[]>();
    for (const r of closest) {
      const arr = byType.get(r.type) ?? [];
      arr.push(r);
      byType.set(r.type, arr);
    }
    return order
      .map((t) => ({ type: t, items: byType.get(t) ?? [] }))
      .filter((g) => g.items.length > 0);
  }, [results, type, emergencyOnly, ambulanceMode, sort, keyword]);

  const visible = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const mergeEtas = useCallback(
    (etas: Array<number | null>, targets: HealthcareResult[]) => {
      setResults((prev) => {
        const map = new Map(targets.map((t, i) => [t.id, etas[i]]));
        const apply = (list: HealthcareResult[]) =>
          list.map((r) =>
            map.has(r.id) ? { ...r, etaMin: map.get(r.id) ?? null } : r,
          );
        const next = apply(prev);
        cacheRef.current.forEach((entry, k) =>
          cacheRef.current.set(k, {
            ...entry,
            results: apply(entry.results),
          }),
        );
        return next;
      });
    },
    [],
  );

  const fetchEtas = useCallback(
    async (targets: HealthcareResult[]) => {
      if (!activeOrigin || targets.length === 0) return;
      const missing = targets
        .filter((t) => t.etaMin == null)
        .slice(0, ETA_BATCH_LIMIT);
      if (missing.length === 0) return;
      etaAbort.current?.abort();
      const ctrl = new AbortController();
      etaAbort.current = ctrl;
      setLoadingEtas(true);
      try {
        const dests = missing
          .map((m) => `${m.latitude},${m.longitude}`)
          .join(";");
        const res = await fetch(
          `/api/route?fromLat=${activeOrigin.lat}&fromLon=${activeOrigin.lon}&dests=${encodeURIComponent(dests)}`,
          { signal: ctrl.signal },
        );
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.etaMin)) {
          mergeEtas(data.etaMin, missing);
        }
      } catch {
        // ETA stays null — straight-line distance still shown.
      } finally {
        setLoadingEtas(false);
      }
    },
    [activeOrigin, mergeEtas],
  );

  useEffect(() => {
    if ((sort === "eta" || ambulanceMode) && visible.length > 0) {
      void fetchEtas(visible.slice(0, ETA_BATCH_LIMIT));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, ambulanceMode, results]);

  const onRoute = useCallback(
    async (f: HealthcareResult) => {
      if (!activeOrigin) return;
      stopAnimation();
      setRoutingId(f.id);
      setSelectedId(f.id);
      setRouteError("");
      setActiveRoute(null);
      try {
        const res = await fetch(
          `/api/route?fromLat=${activeOrigin.lat}&fromLon=${activeOrigin.lon}&toLat=${f.latitude}&toLon=${f.longitude}`,
        );
        const data = await res.json().catch(() => ({}));
        if (
          res.ok &&
          data.success &&
          Array.isArray(data.geometry?.coordinates)
        ) {
          const coords = data.geometry.coordinates as number[][];
          setActiveRoute({
            facilityId: f.id,
            facilityName: f.name,
            roadKm: data.roadKm ?? null,
            etaMin: data.etaMin ?? null,
            estimated: data.estimated === true,
            coords,
          });
          setResults((prev) =>
            prev.map((r) =>
              r.id === f.id
                ? { ...r, roadKm: data.roadKm, etaMin: data.etaMin }
                : r,
            ),
          );
        } else {
          setRouteError(
            `Route to ${f.name} is unavailable right now — showing straight-line distance. Use the Directions button on the card for turn-by-turn navigation.`,
          );
        }
      } catch {
        setRouteError(
          `Route to ${f.name} is unavailable right now — showing straight-line distance. Use the Directions button on the card for turn-by-turn navigation.`,
        );
      } finally {
        setRoutingId(null);
      }
    },
    [activeOrigin, stopAnimation],
  );

  // Secondary route preview animation along activeRoute.coords
  const startRouteAnimation = useCallback(() => {
    if (!activeRoute || activeRoute.coords.length < 2) return;
    stopAnimation();
    setSimulating(true);
    setSimStep(0);
    const total = activeRoute.coords.length;
    const intervalMs = Math.max(80, Math.min(400, Math.floor(15000 / total)));
    let idx = 0;
    simTimerRef.current = setInterval(() => {
      idx += 1;
      if (idx >= total) {
        stopAnimation();
        return;
      }
      setSimStep(idx);
    }, intervalMs);
  }, [activeRoute, stopAnimation]);

  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  const simCoord = useMemo<[number, number] | null>(() => {
    if (!simulating || !activeRoute || !activeRoute.coords[simStep])
      return null;
    const [lon, lat] = activeRoute.coords[simStep];
    return [lat, lon];
  }, [simulating, activeRoute, simStep]);

  const searchPin = useMemo<SearchedPlacePin | null>(() => {
    if (!searchedPlace) return null;
    return {
      lat: searchedPlace.lat,
      lon: searchedPlace.lon,
      label: searchedPlace.label,
    };
  }, [searchedPlace]);

  const onSelect = useCallback((id: string) => {
    setSelectedId(id);
    setExpandedId(id);
    setFacilityPanelOpen(true);
  }, []);
  const openFacilityPanel = useCallback(
    () => setFacilityPanelOpen(true),
    [],
  );

  const hasWorkspace = Boolean(activeOrigin);

  return (
    <div className="-m-[22px] flex min-h-[calc(100vh-64px)] flex-col gap-4 bg-slate-100 p-4 text-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Healthcare Map
          </h1>
          <p className="text-sm text-slate-500">
            {searchedPlace ? (
              <>
                Showing nearby healthcare around{" "}
                <strong>{searchedPlace.label}</strong> (
                {searchedPlace.lat.toFixed(4)}, {searchedPlace.lon.toFixed(4)})
              </>
            ) : gpsCoords ? (
              <>
                Current location detected ({gpsCoords.lat.toFixed(4)},{" "}
                {gpsCoords.lon.toFixed(4)})
              </>
            ) : (
              "Detecting your location or search a place…"
            )}
            {ambulanceMode && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">
                <Siren className="h-3 w-3" /> AMBULANCE MODE
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-slate-500"
        >
          <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
          Use my GPS
        </button>
      </div>

      {/* Nominatim location search: re-centers and loads nearby healthcare around chosen place */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <label
          htmlFor="place-search-input"
          className="block text-xs font-bold text-slate-700"
        >
          Search a place to find nearby healthcare (Nominatim)
        </label>
        <div className="relative mt-1.5 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="place-search-input"
              type="text"
              value={placeQuery}
              onChange={(e) => setPlaceQuery(e.target.value)}
              placeholder="Search any area, station, or town (e.g., 'Bandra station')…"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-8 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {placeQuery && (
              <button
                type="button"
                aria-label="Clear place search"
                onClick={() => {
                  setPlaceQuery("");
                  setPlaceResults([]);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        {searchingPlace && (
          <p className="mt-1.5 text-xs text-slate-500">Searching places…</p>
        )}
        {placeResults.length > 0 && (
          <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50">
            {placeResults.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-slate-900">
                    {p.name}
                  </div>
                  <div className="truncate text-slate-500">{p.address}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPlace(p)}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
                >
                  Search here
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!searchedPlace && <LocationStatus loc={loc} onRetry={requestLocation} />}

      {hasWorkspace && activeOrigin && (
        <>
          <div className="flex flex-col gap-3">
            <HealthcareFilters
              type={type}
              setType={setType}
              emergencyOnly={emergencyOnly}
              setEmergencyOnly={setEmergencyOnly}
              sort={sort}
              setSort={setSort}
              ambulanceMode={ambulanceMode}
              setAmbulanceMode={setAmbulanceMode}
            />

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Filter loaded facilities by name or address…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {activeRoute && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-950">
              <div className="flex flex-wrap items-center gap-2">
                <RouteIcon
                  className="h-4 w-4 text-blue-700"
                  aria-hidden="true"
                />
                <span className="font-bold">
                  Route to {activeRoute.facilityName}
                </span>
                {activeRoute.roadKm != null && (
                  <span>· {activeRoute.roadKm.toFixed(1)} km</span>
                )}
                {activeRoute.etaMin != null && (
                  <span>
                    · ~{Math.max(1, Math.round(activeRoute.etaMin))} min drive
                  </span>
                )}
                {activeRoute.estimated && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                    est. straight line
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!simulating ? (
                  <button
                    type="button"
                    onClick={startRouteAnimation}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-300 bg-white px-2.5 py-1 font-semibold text-blue-900 hover:bg-blue-100"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Animate route
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopAnimation}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                  >
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                    Stop animation
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearRoute}
                  className="rounded-lg px-2 py-1 font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {searching && (
            <p className="text-sm text-slate-500">
              Finding the 5 nearest hospitals, clinics, pharmacies &amp; blood
              banks…
            </p>
          )}
          {searchError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {searchError}{" "}
              <button
                onClick={() =>
                  void fetchResults(activeOrigin.lat, activeOrigin.lon)
                }
                className="font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {staleNote && !searchError && (
            <div
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
              role="status"
            >
              {staleNote}{" "}
              <button
                onClick={() => {
                  cacheRef.current.delete(cacheKey(activeOrigin.lat, activeOrigin.lon));
                  void fetchResults(activeOrigin.lat, activeOrigin.lon);
                }}
                className="font-bold underline"
              >
                Refresh
              </button>
            </div>
          )}

          {widened && results.length > 0 && !searchError && (
            <div
              className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900"
              role="status"
            >
              {widenNoteFor(searchedKm ?? 0)}
            </div>
          )}

          {routeError && (
            <div
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
              role="alert"
            >
              {routeError}
            </div>
          )}

          {!searching && !searchError && visible.length === 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {results.length > 0 ? (
                <>
                  No facilities match the current filters. Clear the keyword,
                  type or emergency filter to see the {results.length} found
                  nearby.
                </>
              ) : (
                <>
                  No hospitals, clinics, pharmacies or blood banks found within{" "}
                  {searchedKm ?? 50} km of this location
                  {widened ? " — the search already widened on its own" : ""}.
                  Try another place or search again.
                </>
              )}{" "}
              <button
                type="button"
                onClick={() => {
                  cacheRef.current.delete(
                    cacheKey(activeOrigin.lat, activeOrigin.lon),
                  );
                  void fetchResults(activeOrigin.lat, activeOrigin.lon);
                }}
                className="font-bold underline"
              >
                Search again
              </button>
            </div>
          )}

          <div className="ai-map-wrap relative flex h-[70vh] flex-col overflow-hidden rounded-xl border border-slate-200 lg:h-[calc(100vh-190px)] lg:min-h-[480px]">
            <div className="min-h-0 flex-1">
              <HealthcareMap
                userLat={gpsCoords?.lat ?? activeOrigin.lat}
                userLon={gpsCoords?.lon ?? activeOrigin.lon}
                accuracyM={gpsCoords?.accuracyM}
                searchLocation={searchPin}
                results={visible}
                selectedId={selectedId}
                onSelect={onSelect}
                onMapClick={openFacilityPanel}
                routeCoords={activeRoute?.coords ?? null}
                simCoord={simCoord}
                simLabel={
                  simulating && activeRoute
                    ? `Previewing route to ${activeRoute.facilityName}`
                    : undefined
                }
              />
            </div>
            {facilityPanelOpen && visible.length > 0 && (
              <aside
                aria-label="Nearby facilities"
                className="absolute right-3 top-3 z-[1000] flex max-h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-xl backdrop-blur-sm sm:w-96"
              >
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-3 py-2.5">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Nearby facilities
                    </h2>
                    <p className="text-xs text-slate-500">
                      {type === "all"
                        ? `Closest ${TOP_PER_TYPE}`
                        : `Top ${TOP_PER_TYPE} nearest`}{" "}
                      · select a card for details
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close facilities panel"
                    onClick={() => setFacilityPanelOpen(false)}
                    className="shrink-0 rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="min-h-0 overflow-y-auto p-3">
                  {loadingEtas && (
                    <p className="mb-3 text-xs text-slate-500">
                      Calculating road distance…
                    </p>
                  )}
                  <div className="flex flex-col gap-4">
                    {groups.map((g) => (
                      <section key={g.type}>
                        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-slate-500">
                          Nearest{" "}
                          {g.type === "blood"
                            ? "blood banks"
                            : g.type === "pharmacy"
                              ? "pharmacies"
                              : `${g.type}s`}{" "}
                          ({g.items.length})
                        </h3>
                        <div className="flex flex-col gap-3">
                          {g.items.map((f, i) => (
                            <div key={f.id}>
                              <span className="mb-1 inline-block rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                                #{i + 1} · {f.distanceKm.toFixed(1)} km
                              </span>
                              <HealthcareCard
                                facility={f}
                                userLat={activeOrigin.lat}
                                userLon={activeOrigin.lon}
                                expanded={expandedId === f.id}
                                onToggleDetails={() =>
                                  setExpandedId(
                                    expandedId === f.id ? null : f.id,
                                  )
                                }
                                onRoute={() => void onRoute(f)}
                                routing={routingId === f.id}
                              />
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>
              </aside>
            )}
            <p className="shrink-0 bg-white px-2 py-1 text-[11px] text-slate-500">
              © OpenStreetMap contributors · Data: Overpass API · Search:
              Nominatim · Routing: OSRM
            </p>
          </div>
        </>
      )}
    </div>
  );
}
