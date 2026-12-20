import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import mongoose from "mongoose"

// Backend / services analysis for the superadmin: probe every platform
// service plus the shared MongoDB and report up/down + latency so problems
// are visible in one place.
// Server-side probe targets: container-internal URLs when deployed with
// Compose (INTERNAL_BACKEND_BASE_URL=http://terminal:3000,
// AI_ENGINE_INTERNAL_URL=http://ai-engine:8000/api/v1), localhost in dev.
const AI_BASE = (process.env.AI_ENGINE_INTERNAL_URL || process.env.NEXT_PUBLIC_AI_ENGINE_URL || "http://localhost:8000/api/v1")
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/$/, "");
const TERMINAL_BASE = (process.env.INTERNAL_BACKEND_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const AI_CHAT_BASE = (process.env.AI_CHAT_URL || "http://localhost:3003").replace(/\/$/, "");

const SERVICES = [
  { name: "AI Engine (backend)", url: `${AI_BASE}/health`, kind: "health" },
  { name: "Hospital Terminal", url: `${TERMINAL_BASE}/login`, kind: "page" },
  { name: "Hub landing", url: `${TERMINAL_BASE}/hub`, kind: "page" },
  { name: "Register", url: `${TERMINAL_BASE}/register`, kind: "page" },
  { name: "AI Chat", url: `${AI_CHAT_BASE}/`, kind: "page" },
  { name: "Pharmacy", url: `${TERMINAL_BASE}/pharmacy`, kind: "page" },
  { name: "Superadmin (this app)", url: `${TERMINAL_BASE}/superadmin`, kind: "self" },
]

async function probe(url: string, timeoutMs = 6000): Promise<{ up: boolean; status?: number; ms: number; detail?: string }> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeoutMs)
  const start = Date.now()
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: "manual" })
    // Any HTTP response (even 3xx/4xx/5xx) means the process is alive.
    // 2xx/3xx = healthy, anything else = up but degraded.
    const ms = Date.now() - start
    return {
      up: true,
      status: res.status,
      ms,
      detail: res.status < 400 ? "OK" : `Responded HTTP ${res.status} — check that service`,
    }
  } catch (e: any) {
    return { up: false, ms: Date.now() - start, detail: e?.name === "AbortError" ? "Timed out (service may be down)" : "Connection refused (service not running?)" }
  } finally {
    clearTimeout(t)
  }
}

async function requireSuper() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "superadmin") {
    return null
  }
  return session
}

export async function GET() {
  const session = await requireSuper()
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })

  const services = await Promise.all(
    SERVICES.map(async (s) => {
      if (s.kind === "self") {
        return { ...s, up: true, status: 200, ms: 0, detail: "This portal (serving this response)" }
      }
      const r = await probe(s.url)
      return { ...s, ...r }
    })
  )

  let mongo: { up: boolean; ms: number; detail: string }
  try {
    await dbConnect()
    const start = Date.now()
    await mongoose.connection.db!.admin().ping()
    const collections = await mongoose.connection.db!.listCollections().toArray()
    mongo = { up: true, ms: Date.now() - start, detail: `${collections.length} collections reachable (shared swasthara DB)` }
  } catch (e: any) {
    mongo = { up: false, ms: 0, detail: e?.message || "MongoDB ping failed" }
  }

  const down = services.filter((s) => !s.up).length + (mongo.up ? 0 : 1)
  return NextResponse.json({
    success: true,
    checkedAt: new Date().toISOString(),
    summary: down === 0 ? "healthy" : "issues",
    downCount: down,
    mongo,
    services,
  })
}
