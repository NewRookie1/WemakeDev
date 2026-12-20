"use client";

import { useEffect, useRef } from "react";

export interface UsePollerOptions {
  intervalMs: number;
  /** Backoff ladder used while the polled payload signature is unchanged. */
  backoff?: number[];
  /** Skip ticks while the tab is hidden (document.hidden). Default true. */
  pauseWhenHidden?: boolean;
  /** Run the first tick on mount instead of waiting one interval. Default true. */
  immediate?: boolean;
}

/**
 * Shared polling hook (Phase C frontend performance).
 * - Pauses while `document.hidden` (when `pauseWhenHidden`, default true).
 * - Backs off along `backoff` while the callback's returned value keeps the
 *   same JSON signature; resets to `intervalMs` on change.
 * - Aborts in-flight work on unmount via AbortController.
 *
 * The callback may return a JSON-serializable signature (or void). When it
 * returns `undefined`, no backoff comparison is applied (fixed interval).
 */
export function usePoller(
  cb: (signal: AbortSignal) => Promise<unknown> | unknown,
  { intervalMs, backoff = [5000, 15000, 30000], pauseWhenHidden = true, immediate = true }: UsePollerOptions
): void {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  });

  useEffect(() => {
    let alive = true;
    const ctrl = new AbortController();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let level = 0;
    let lastSig: string | null = null;

    const tick = async () => {
      if (!alive || ctrl.signal.aborted) return;
      if (pauseWhenHidden && typeof document !== "undefined" && document.hidden) {
        // Tab hidden: retry at base interval without running the fetch.
        if (alive) timer = setTimeout(tick, intervalMs);
        return;
      }
      try {
        const out = await cbRef.current(ctrl.signal);
        if (!alive || ctrl.signal.aborted) return;
        // Back off only when the callback produced a comparable signature.
        if (out !== undefined) {
          let sig: string | null = null;
          try {
            sig = JSON.stringify(out ?? null);
          } catch {
            sig = null;
          }
          if (sig !== null) {
            if (lastSig !== null && sig === lastSig) {
              level = Math.min(level + 1, backoff.length - 1);
            } else {
              level = 0;
            }
            lastSig = sig;
          }
        }
      } catch {
        // Keep polling; treat errors as "unchanged" so we back off gently.
        level = Math.min(level + 1, backoff.length - 1);
      }
      if (!alive || ctrl.signal.aborted) return;
      const next = lastSig === null && level === 0 ? intervalMs : (backoff[level] ?? intervalMs);
      // When no signature tracking happened, stay on the base interval.
      const delay = lastSig === null ? intervalMs : next;
      timer = setTimeout(tick, delay);
    };

    timer = setTimeout(tick, immediate ? 0 : intervalMs);

    const onVis = () => {
      // When the tab becomes visible again, poll promptly.
      if (!document.hidden && alive) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(tick, 1000);
      }
    };
    if (pauseWhenHidden && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVis);
    }

    return () => {
      alive = false;
      ctrl.abort();
      if (timer) clearTimeout(timer);
      if (pauseWhenHidden && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVis);
      }
    };
    // Intentionally run once per mount/interval change; cb via ref stays fresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalMs, pauseWhenHidden, immediate]);
}

export default usePoller;
