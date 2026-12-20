import type { HealthcareType } from "./healthcare";

// Public mirrors flap independently; point OVERPASS_URLS (comma-separated) at
// your own instance(s) to override the list.
const DEFAULT_OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const OVERPASS_URLS: string[] =
  (typeof process !== "undefined" && process.env.OVERPASS_URLS
    ? process.env.OVERPASS_URLS.split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : null) ?? DEFAULT_OVERPASS_URLS;

export interface OsmElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

/** Build the Overpass QL query for hospitals, clinics, pharmacies, blood banks. */
export function buildOverpassQuery(
  lat: number,
  lon: number,
  radiusM: number,
  queryTimeoutSec = 25,
): string {
  const around = `(around:${Math.round(radiusM)},${lat},${lon})`;
  // Note: healthcare=hospital|clinic|pharmacy duplicates amenity=* for the
  // same objects — skipped to keep the query fast (only blood_bank differs).
  // Nodes + ways cover virtually all amenities; relations are skipped —
  // they add heavy geometry work for almost no extra hits.
  const kinds: Array<[string, string]> = [
    ["amenity", "hospital"],
    ["amenity", "clinic"],
    ["amenity", "doctors"],
    ["amenity", "pharmacy"],
    ["healthcare", "pharmacy"],
    ["shop", "chemist"],
    ["healthcare", "chemist"],
    ["amenity", "blood_donation"],
    ["healthcare", "blood_bank"],
  ];
  const blocks = kinds
    .map(
      ([k, v]) =>
        `  node["${k}"="${v}"]${around};\n  way["${k}"="${v}"]${around};`,
    )
    .join("\n");
  return `[out:json][timeout:${queryTimeoutSec}];\n(\n${blocks}\n);\nout center tags;`;
}

export function classifyOsm(
  tags: Record<string, string> = {},
): HealthcareType | null {
  if (tags.amenity === "hospital" || tags.healthcare === "hospital")
    return "hospital";
  if (
    tags.amenity === "clinic" ||
    tags.amenity === "doctors" ||
    tags.healthcare === "clinic"
  )
    return "clinic";
  if (
    tags.amenity === "pharmacy" ||
    tags.healthcare === "pharmacy" ||
    tags.shop === "chemist" ||
    tags.healthcare === "chemist"
  ) {
    return "pharmacy";
  }
  if (tags.healthcare === "blood_bank" || tags.amenity === "blood_donation")
    return "blood";
  return null;
}

/** emergency=yes / emergency=24/7 / emergency=yes on the tags → true; explicit no → false; else null (unknown, never invented). */
export function parseEmergency(
  tags: Record<string, string> = {},
): boolean | null {
  const v = (tags.emergency || "").toLowerCase();
  if (["yes", "24/7", "24h", "designated"].includes(v)) return true;
  if (v === "no") return false;
  return null;
}

export function addressOf(tags: Record<string, string> = {}): string | null {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
  ].filter(Boolean);
  if (parts.length > 0) return parts.join(", ");
  return tags.address || null;
}

export interface FetchOverpassOptions {
  /** Per-mirror timeout (ms). Mirrors are raced in parallel, so this only
   * bounds how long a slow mirror may delay the *failure* path — a working
   * mirror answers whenever it answers. Default 10000. */
  perMirrorTimeoutMs?: number;
}

function abortError(): Error {
  const e = new Error("Aborted");
  e.name = "AbortError";
  return e;
}

/**
 * Query every mirror in parallel and return the first valid JSON answer.
 *
 * Public Overpass mirrors flap independently (capacity 502s, 504s, broken
 * hosts returning HTML error pages with HTTP 200), so sequential fallback
 * pays each mirror's timeout in turn and often never reaches the one mirror
 * that is actually healthy. Racing removes that penalty: fast mirrors fail
 * fast, a slow-but-working mirror still wins, and the caller's abort signal
 * rejects immediately while cancelling every in-flight attempt.
 */
export async function fetchOverpass(
  query: string,
  signal?: AbortSignal,
  opts?: FetchOverpassOptions,
): Promise<OsmElement[]> {
  const perMirrorMs = opts?.perMirrorTimeoutMs ?? 10000;
  if (signal?.aborted) throw abortError();

  const attempts = OVERPASS_URLS.map(
    (url) =>
      new Promise<OsmElement[]>((resolve, reject) => {
        const timeout =
          typeof AbortSignal.timeout === "function"
            ? AbortSignal.timeout(perMirrorMs)
            : null;
        const attemptSignal =
          timeout && typeof AbortSignal.any === "function"
            ? AbortSignal.any(
                [signal, timeout].filter(Boolean) as AbortSignal[],
              )
            : (signal ?? timeout);
        fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            // Overpass mirrors rate-limit requests without an identifying UA.
            "User-Agent": "SwastharaNearby/1.0 (nearby healthcare module)",
          },
          body: "data=" + encodeURIComponent(query),
          signal: attemptSignal,
        })
          .then(async (res) => {
            // e.g. main server at capacity: 502 "All query workers are busy";
            // some mirrors reply 200 with an XHTML error page instead of JSON.
            if (!res.ok)
              throw new Error(`Overpass HTTP ${res.status} (${url})`);
            const data = (await res.json()) as { elements?: OsmElement[] };
            resolve(Array.isArray(data.elements) ? data.elements : []);
          })
          .catch(reject);
      }),
  );

  return new Promise<OsmElement[]>((resolve, reject) => {
    let failures = 0;
    let lastError: unknown = new Error("All Overpass mirrors failed");
    let settled = false;

    // Safety net: a mirror that ignores its own abort (stalled body read,
    // wedged socket) otherwise holds the whole race open — that is how a
    // 16 s per-mirror budget once turned into a 51 s request. Bound the
    // failure path at perMirrorMs + slack; a working mirror still wins
    // whenever it answers, well inside that window.
    const capTimer = setTimeout(() => {
      settle(() =>
        reject(
          lastError instanceof Error
            ? lastError
            : new Error("All Overpass mirrors timed out"),
        ),
      );
    }, perMirrorMs + 3000);

    function cleanup() {
      signal?.removeEventListener("abort", onAbort);
    }
    function onAbort() {
      settle(() => reject(abortError()));
    }
    function settle(fn: () => void) {
      if (settled) return;
      settled = true;
      clearTimeout(capTimer);
      cleanup();
      fn();
    }

    signal?.addEventListener("abort", onAbort, { once: true });
    if (signal?.aborted) {
      onAbort();
      return;
    }

    for (const attempt of attempts) {
      attempt.then(
        (elements) => settle(() => resolve(elements)),
        (e) => {
          // Caller cancelled — onAbort already settled the race.
          if (signal?.aborted) return;
          failures += 1;
          lastError = e;
          if (failures === OVERPASS_URLS.length) {
            settle(() => reject(lastError));
          }
        },
      );
    }
  });
}
