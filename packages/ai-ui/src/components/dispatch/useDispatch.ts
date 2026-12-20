"use client";

// useDispatch — all data + connection logic for the dispatch console.
//
// Connection strategy (keeps the browser console clean and self-healing):
//   1. Probe GET /api/dispatch/health. The engine runs IN-PROCESS on this
//      app's origin (ai-chat, port 3003) — there is no separate :3100
//      server and no socket channel anymore. Failures are app-level data
//      (`online: false`), never a network error in the console.
//   2. Poll GET /api/dispatch/state every 2s — the simulation ticks at the
//      same cadence, so each poll delivers the full fleet/incident/route/
//      log state in one payload.
//   3. If a poll fails, detach and quietly re-probe health every 8s until it
//      is back, then resume polling — the panel recovers without a reload.

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SEV_META,
  type Incident,
  type LogEvent,
  type RouteLeg,
  type Severity,
  type Snapshot,
  type TrafficZone,
} from "./types";

const PROXY = "/api/dispatch";
const OFFLINE_MSG = "Dispatch service is offline.";
const POLL_MS = 2000;
const RETRY_MS = 8000;
const LOG_LIMIT = 80;

const FALLBACK_CITY = { name: "Mumbai (Bandra)", lat: 19.076, lng: 72.8777 };

/** GET /api/dispatch/state — snapshot + accumulated routes/logs + liveness. */
interface StatePayload extends Snapshot {
  online: boolean;
  routes: Record<string, RouteLeg[]>;
  logs: LogEvent[];
}

/** Raw SOS form payload — validated + posted by `raiseSos`. */
export interface SosInput {
  lat: string;
  lng: string;
  severity: Severity;
  patientName: string;
  condition: string;
}

export function useDispatch() {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [routes, setRoutes] = useState<Record<string, RouteLeg[]>>({});
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  // ── toast auto-dismiss ────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // ── connection orchestration: health probe → state polling → auto-retry ───
  useEffect(() => {
    let dead = false;
    let stateTimer: ReturnType<typeof setInterval> | null = null;
    let retryTimer: ReturnType<typeof setInterval> | null = null;

    const stopState = () => {
      if (stateTimer) {
        clearInterval(stateTimer);
        stateTimer = null;
      }
    };
    const stopRetry = () => {
      if (retryTimer) {
        clearInterval(retryTimer);
        retryTimer = null;
      }
    };

    const startRetry: () => void = () => {
      if (dead || retryTimer) return;
      retryTimer = setInterval(async () => {
        if (dead) return;
        try {
          const res = await fetch(`${PROXY}/health`, { cache: "no-store" });
          const data = (await res.json()) as { online?: boolean };
          if (!dead && data.online) {
            stopRetry();
            setOnline(true);
            startState();
          }
        } catch {
          /* keep retrying */
        }
      }, RETRY_MS);
    };

    const pollState = async () => {
      if (dead) return;
      try {
        const res = await fetch(`${PROXY}/state`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as StatePayload;
        if (!data.online) throw new Error("offline");
        if (dead) return;
        const { online: _online, routes: routeLines, logs: logLines, ...snapshot } = data;
        setOnline(true);
        setConnected(true);
        setSnap(snapshot);
        setRoutes(routeLines ?? {});
        setLogs((logLines ?? []).slice(-LOG_LIMIT));
      } catch {
        if (dead) return;
        setConnected(false);
        setOnline(false);
        stopState();
        startRetry();
      }
    };

    const startState = () => {
      if (dead || stateTimer) return;
      stopRetry();
      void pollState();
      stateTimer = setInterval(pollState, POLL_MS);
    };

    (async () => {
      try {
        const res = await fetch(`${PROXY}/health`, { cache: "no-store" });
        const data = (await res.json()) as { online?: boolean };
        if (dead) return;
        if (data.online) {
          setOnline(true);
          startState();
        } else {
          setOnline(false);
          startRetry();
        }
      } catch {
        if (!dead) {
          setOnline(false);
          startRetry();
        }
      }
    })();

    return () => {
      dead = true;
      stopState();
      stopRetry();
    };
  }, []);

  // ── derived ───────────────────────────────────────────────────────────────
  const ambulances = snap?.ambulances ?? [];
  const incidents = snap?.incidents ?? [];
  const openIncidents = useMemo(
    () => incidents.filter((i) => i.status !== "completed"),
    [incidents]
  );
  const available = ambulances.filter(
    (a) => a.status === "available" || a.status === "patrol"
  ).length;
  const busy = ambulances.length - available;
  const city = snap?.city ?? FALLBACK_CITY;

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selected) ?? null,
    [incidents, selected]
  );
  const focusTarget = useMemo(
    () =>
      selectedIncident
        ? { lat: selectedIncident.lat, lng: selectedIncident.lng, zoom: 15 }
        : null,
    [selectedIncident]
  );
  const flatRoutes = useMemo(() => Object.values(routes).flat(), [routes]);

  const offline = online === false && !connected;
  const statusChip = connected ? "Live" : online === false ? "Offline" : "Connecting…";

  // ── actions ───────────────────────────────────────────────────────────────
  /** Validate + POST a new SOS. Returns true when the incident was created. */
  const raiseSos = useCallback(async (input: SosInput): Promise<boolean> => {
    const la = Number(input.lat);
    const lo = Number(input.lng);
    if (
      !Number.isFinite(la) ||
      la < -90 ||
      la > 90 ||
      !Number.isFinite(lo) ||
      lo < -180 ||
      lo > 180
    ) {
      setToast("Enter a valid pickup point — or tap the map to set it.");
      return false;
    }
    setSending(true);
    try {
      const res = await fetch(`${PROXY}/incidents`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lat: la,
          lng: lo,
          severity: input.severity,
          patientName: input.patientName,
          condition: input.condition,
        }),
      });
      const data = (await res.json()) as {
        success: boolean;
        incident?: Incident;
        message?: string;
      };
      if (data.success && data.incident) {
        setToast(`SOS raised · ${data.incident.id} · ${SEV_META[input.severity].label}`);
        setSelected(data.incident.id);
        return true;
      }
      setToast(data.message || "Could not raise the SOS.");
      return false;
    } catch {
      setToast(OFFLINE_MSG);
      return false;
    } finally {
      setSending(false);
    }
  }, []);

  /** Toggle a simulated traffic-jam zone. */
  const toggleZone = useCallback(async (zone: TrafficZone): Promise<void> => {
    try {
      const res = await fetch(`${PROXY}/traffic`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ zoneId: zone.id, active: !zone.active }),
      });
      const data = (await res.json()) as { success: boolean; message?: string };
      if (!data.success) setToast(data.message || "Traffic update failed.");
    } catch {
      setToast(OFFLINE_MSG);
    }
  }, []);

  /** Re-seed the fleet and clear local call state. */
  const resetSim = useCallback(async (): Promise<void> => {
    setResetting(true);
    try {
      const res = await fetch(`${PROXY}/sim/reset`, { method: "POST" });
      const data = (await res.json()) as { success: boolean; message?: string };
      if (data.success) {
        setRoutes({});
        setSelected(null);
        setLogs([]);
        setToast("Simulation reset — fleet re-seeded.");
      } else {
        setToast(data.message || "Reset failed.");
      }
    } catch {
      setToast(OFFLINE_MSG);
    } finally {
      setResetting(false);
    }
  }, []);

  /** Select an incident (click again to deselect). */
  const toggleSelect = useCallback((id: string): void => {
    setSelected((prev) => (prev === id ? null : id));
  }, []);

  return {
    // connection
    snap,
    connected,
    offline,
    statusChip,
    // data
    city,
    ambulances,
    incidents,
    openIncidents,
    available,
    busy,
    flatRoutes,
    logs,
    // ui state
    toast,
    sending,
    resetting,
    selected,
    focusTarget,
    // actions
    raiseSos,
    toggleZone,
    resetSim,
    toggleSelect,
  };
}
