// Dispatch API — the ambulance console runs IN-PROCESS on this origin
// (ai-chat, port 3003). There is no standalone :3100 server anymore: the
// engine lives in @/lib/dispatch and the console polls /api/dispatch/state
// (see packages/ai-ui/src/components/dispatch/useDispatch.ts).
//
// Next.js 16 route handlers use the Web Request/Response APIs. This is a
// catch-all ([...path]) with an allow-list, so only the endpoints the
// dispatch panel actually uses are reachable.
//
// The engine imports `node:events` — pin the Node.js runtime explicitly so
// this handler can never be evaluated on the edge.

import {
  ensureStarted,
  getHealth,
  getState,
  raiseIncident,
  toggleTrafficZone,
  resetSimulation,
  listHospitals,
} from "@/lib/dispatch/engine";
import { homePoint } from "@/lib/dispatch/store";

export const runtime = "nodejs";

const UNKNOWN = (key: string) =>
  Response.json({ success: false, message: `Unknown dispatch endpoint: ${key}` }, { status: 404 });

async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** GET /api/dispatch/<key> — health, state, hospitals. */
export async function GET(req: Request, ctx: RouteContext<"/api/dispatch/[...path]">) {
  const { path } = await ctx.params;
  const key = path.join("/");

  if (key === "health") return Response.json(getHealth());
  if (key === "state") return Response.json(getState());
  if (key === "hospitals") {
    ensureStarted();
    const url = new URL(req.url);
    const home = homePoint();
    const la = Number(url.searchParams.get("lat") ?? home.lat);
    const lo = Number(url.searchParams.get("lng") ?? home.lng);
    const hospitals = await listHospitals(la, lo);
    return Response.json({ success: true, hospitals });
  }
  return UNKNOWN(key);
}

/** POST /api/dispatch/<key> — incidents, traffic, sim/reset. */
export async function POST(req: Request, ctx: RouteContext<"/api/dispatch/[...path]">) {
  const { path } = await ctx.params;
  const key = path.join("/");
  const body = await readBody(req);

  if (key === "incidents") {
    const la = Number(body.lat);
    const lo = Number(body.lng);
    if (!Number.isFinite(la) || la < -90 || la > 90 || !Number.isFinite(lo) || lo < -180 || lo > 180) {
      return Response.json(
        { success: false, message: "lat/lng required and must be valid coordinates." },
        { status: 400 }
      );
    }
    const incident = await raiseIncident({
      lat: la,
      lng: lo,
      severity: body.severity as string | undefined,
      patientName: body.patientName as string | undefined,
      condition: body.condition as string | undefined,
      place: body.place as string | undefined,
    });
    return Response.json({ success: true, incident }, { status: 201 });
  }

  if (key === "traffic") {
    const zone = toggleTrafficZone(
      typeof body.zoneId === "string" ? body.zoneId : undefined,
      typeof body.active === "boolean" ? body.active : undefined
    );
    if (!zone) return Response.json({ success: false, message: "No traffic zones configured." }, { status: 404 });
    return Response.json({ success: true, zone });
  }

  if (key === "sim/reset") {
    const state = resetSimulation();
    return Response.json({ success: true, state });
  }

  return UNKNOWN(key);
}
