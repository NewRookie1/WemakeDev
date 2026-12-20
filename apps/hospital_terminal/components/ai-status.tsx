"use client"

import { useEffect, useState } from "react"

// Live AI-engine (:8000) health pill for the landing page.
export function AiStatus() {
  const [health, setHealth] = useState("checking…")

  useEffect(() => {
    // Public AI-engine origin (NEXT_PUBLIC_AI_ENGINE_URL includes /api/v1);
    // strip it to reach the engine's root /health. Localhost fallback = dev.
    const aiBase = (process.env.NEXT_PUBLIC_AI_ENGINE_URL || "http://localhost:8000/api/v1")
      .replace(/\/api\/v1\/?$/, "")
      .replace(/\/$/, "");
    fetch(`${aiBase}/health`)
      .then((r) => (r.ok ? "online" : "down"))
      .catch(() => "down")
      .then(setHealth)
  }, [])

  return (
    <span
      className="mc-badge"
      style={{
        background: health === "online" ? "#dcfce7" : health === "down" ? "#fee2e2" : "#f1f5f9",
        color: health === "online" ? "#166534" : health === "down" ? "#991b1b" : "#475569",
      }}
    >
      AI engine :8000 — {health}
    </span>
  )
}
