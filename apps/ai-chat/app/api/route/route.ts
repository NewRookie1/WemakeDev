import { NextResponse } from "next/server";
import { fetchOsrmRoute, fetchOsrmTable } from "@swasthara/ai-ui";

function num(v: string | null): number | null {
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function validLatLon(lat: number | null, lon: number | null): boolean {
  return (
    lat !== null && lon !== null &&
    lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
  );
}

/**
 * Road routing via OSRM (free demo server).
 *
 * Single route:
 *   GET /api/route?fromLat=&fromLon=&toLat=&toLon=
 * Batch ETAs (1 origin → N destinations, max 50):
 *   GET /api/route?fromLat=&fromLon=&dests=LAT,LON;LAT,LON
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fromLat = num(searchParams.get("fromLat"));
  const fromLon = num(searchParams.get("fromLon"));

  if (!validLatLon(fromLat, fromLon)) {
    return NextResponse.json({ success: false, message: "Invalid origin coordinates." }, { status: 400 });
  }

  // Batch mode for "Fastest ETA" sorting.
  const destsParam = searchParams.get("dests");
  if (destsParam) {
    const dests = destsParam
      .split(";")
      .slice(0, 50)
      .map((pair) => {
        const [a, b] = pair.split(",").map(Number);
        return { latitude: a, longitude: b };
      })
      .filter((d) => validLatLon(d.latitude, d.longitude));
    if (dests.length === 0) {
      return NextResponse.json({ success: false, message: "No valid destinations." }, { status: 400 });
    }
    try {
      const etaMin = await fetchOsrmTable(fromLat as number, fromLon as number, dests);
      return NextResponse.json({ success: true, etaMin });
    } catch {
      return NextResponse.json({ success: false, message: "Routing temporarily unavailable." }, { status: 502 });
    }
  }

  // Single-route mode for the drawn path.
  const toLat = num(searchParams.get("toLat"));
  const toLon = num(searchParams.get("toLon"));
  if (!validLatLon(toLat, toLon)) {
    return NextResponse.json({ success: false, message: "Invalid destination coordinates." }, { status: 400 });
  }
  try {
    const route = await fetchOsrmRoute(
      fromLat as number, fromLon as number, toLat as number, toLon as number
    );
    return NextResponse.json({ success: true, ...route });
  } catch {
    return NextResponse.json({ success: false, message: "Routing temporarily unavailable." }, { status: 502 });
  }
}
