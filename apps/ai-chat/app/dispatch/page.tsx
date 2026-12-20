"use client";

import dynamic from "next/dynamic";

const DispatchPanel = dynamic(() => import("@swasthara/ai-ui").then((m) => m.DispatchPanel), {
  ssr: false,
  loading: () => (
    <p className="ai-muted" style={{ padding: 18 }}>
      Loading dispatch console…
    </p>
  ),
});

// Ambulance dispatch is client-only: Leaflet needs the browser (no SSR).
export default function DispatchPage() {
  return <DispatchPanel />;
}
