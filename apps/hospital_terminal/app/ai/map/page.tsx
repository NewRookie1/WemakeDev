"use client";

import dynamic from "next/dynamic";

const MapPanel = dynamic(() => import("@swasthara/ai-ui").then((m) => m.MapPanel), {
  ssr: false,
  loading: () => <p className="mc-sub" style={{ padding: 18 }}>Loading map…</p>,
});

// Phase C: Leaflet loads client-only so the map chunk stays out of the initial bundle.
// Map still loads when /ai/map opens via this dynamic import.
export default function AiMapPage() {
  return <MapPanel />;
}
