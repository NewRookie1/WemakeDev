// Standalone client for the in-process dispatch engine.
//
// `useDispatch.raiseSos` lives inside the console hook and drags the whole
// polling connection with it — chat needs to raise a call *without* mounting
// that console, so this is the bare fetch.

export interface RaiseIncidentInput {
  lat: number;
  lng: number;
  severity: "critical" | "high" | "moderate";
  patientName?: string;
  condition?: string;
  /** Human label for the area (reverse-geocoded), used if the fleet re-homes. */
  place?: string;
}

export interface RaisedIncident {
  id: string;
  lat: number;
  lng: number;
  severity: "critical" | "high" | "moderate";
  status: string;
  etaMin: number | null;
  roadKm: number | null;
}

export interface RaiseIncidentResult {
  ok: boolean;
  incident: RaisedIncident | null;
  message: string;
}

/**
 * POST an SOS to `/api/dispatch/incidents`.
 * Never throws: chat treats any failure as "not available here".
 */
export async function raiseIncident(
  input: RaiseIncidentInput,
): Promise<RaiseIncidentResult> {
  try {
    const res = await fetch("/api/dispatch/incidents", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      success?: boolean;
      incident?: RaisedIncident;
      message?: string;
    };
    if (res.ok && data.success && data.incident) {
      return { ok: true, incident: data.incident, message: "" };
    }
    return {
      ok: false,
      incident: null,
      message: data.message || "Could not dispatch an ambulance.",
    };
  } catch {
    return {
      ok: false,
      incident: null,
      message: "Dispatch service is unavailable right now.",
    };
  }
}
