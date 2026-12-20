"use client";

import dynamic from "next/dynamic";

const NearbyHealthcare = dynamic(
  () => import("@swasthara/ai-ui").then((m) => m.NearbyHealthcare),
  {
    ssr: false,
    loading: () => (
      <p className="ai-muted" style={{ padding: 18 }}>
        Loading healthcare map…
      </p>
    ),
  },
);

export default function NearbyClient() {
  return <NearbyHealthcare />;
}
