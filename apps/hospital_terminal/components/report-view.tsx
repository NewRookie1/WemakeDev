"use client"

import { useState } from "react"

// As-is report rendering: lab scans / graphs are shown exactly as filed
// (image, PDF) — never reduced to transcribed text. Reference baselines are
// drawn next to values as a visual range bar wherever they parse.

export const MAX_ATTACHMENTS = 5
export const MAX_FILE_BYTES = 3 * 1024 * 1024 // 3 MB per scan (data-URL stored)

export function isImage(att: any): boolean {
  const t = String(att?.type || "")
  const u = String(att?.url || "")
  return t.startsWith("image/") || u.startsWith("data:image/") || /\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(u)
}

export function isPdf(att: any): boolean {
  const t = String(att?.type || "")
  const u = String(att?.url || "")
  return t === "application/pdf" || u.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(u)
}

// Browser file -> { name, url (data URL), type }, with size guard.
export function fileToAttachment(file: File): Promise<{ name: string; url: string; type: string }> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error(`"${file.name}" is ${(file.size / 1048576).toFixed(1)} MB — max ${MAX_FILE_BYTES / 1048576} MB per scan.`))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`))
    reader.onload = () => resolve({ name: file.name, url: String(reader.result || ""), type: file.type || "application/octet-stream" })
    reader.readAsDataURL(file)
  })
}

export function sanitizeAttachments(list: any[]): { ok: boolean; message?: string; attachments?: any[] } {
  const arr = Array.isArray(list) ? list : []
  if (arr.length > MAX_ATTACHMENTS) return { ok: false, message: `Max ${MAX_ATTACHMENTS} scans per report.` }
  const clean = []
  for (const a of arr) {
    const name = String(a?.name || "scan").slice(0, 200)
    const url = String(a?.url || "")
    if (!url) continue
    if (url.length > MAX_FILE_BYTES * 1.4) return { ok: false, message: `"${name}" is too large (max ~3 MB).` }
    if (!/^(data:(image|application)\/|https?:\/\/)/.test(url)) {
      return { ok: false, message: `"${name}" must be an image/PDF upload or an http(s) link.` }
    }
    clean.push({ name, url, type: String(a?.type || "application/octet-stream").slice(0, 100) })
  }
  return { ok: true, attachments: clean }
}

export function AttachmentViewer({ attachments, compact }: { attachments: any[]; compact?: boolean }) {
  const [lightbox, setLightbox] = useState<string | null>(null)
  const list = Array.isArray(attachments) ? attachments.filter((a) => a?.url) : []
  if (list.length === 0) return null
  return (
    <div style={{ marginTop: 10 }}>
      <span className="mc-kv-label">Scanned report — as filed by the lab ({list.length})</span>
      <div className="mc-actions" style={{ marginTop: 6 }}>
        {list.map((a: any, i: number) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
            {isImage(a) ? (
              <img
                src={a.url}
                alt={a.name || `scan ${i + 1}`}
                onClick={() => setLightbox(a.url)}
                className="mc-clickable"
                style={{
                  width: compact ? 72 : 120, height: compact ? 72 : 90, objectFit: "cover",
                  borderRadius: 8, border: "1px solid #cbd5e1", cursor: "zoom-in", background: "#EBEAF1",
                }}
              />
            ) : (
              <button
                onClick={() => setLightbox(a.url)}
                className="mc-btn mc-btn-outline"
                style={{ minHeight: 40, fontSize: "0.85rem" }}
              >
                {isPdf(a) ? "PDF" : "File"} {String(a.name || `file ${i + 1}`).slice(0, 18)}
              </button>
            )}
            <span className="mc-sub" style={{ fontSize: "0.75rem", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {a.name || `scan ${i + 1}`}
            </span>
          </div>
        ))}
      </div>
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 200, background: "rgba(15,23,42,.85)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 20, cursor: "zoom-out",
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#EBEAF1", borderRadius: 12, padding: 12, maxWidth: "92vw", maxHeight: "90vh", overflow: "auto", cursor: "default" }}>
            {/^data:image\/|\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(lightbox) || lightbox.startsWith("data:image") ? (
              <img src={lightbox} alt="Lab report scan" style={{ maxWidth: "88vw", maxHeight: "80vh", borderRadius: 8 }} />
            ) : (
              <iframe src={lightbox} title="Lab report document" style={{ width: "88vw", maxWidth: 900, height: "80vh", border: "1px solid #e2e8f0", borderRadius: 8 }} />
            )}
            <div className="mc-actions" style={{ marginTop: 8, justifyContent: "space-between" }}>
              <a href={lightbox} target="_blank" rel="noreferrer" className="mc-btn mc-btn-outline" style={{ minHeight: 36 }}>
                Open in new tab
              </a>
              <button onClick={() => setLightbox(null)} className="mc-btn mc-btn-primary" style={{ minHeight: 36 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Parse "12–16", "12-16", "<5", ">200" style baselines into { lo, hi }.
export function parseBaseline(ref: unknown): { lo?: number; hi?: number } {
  if (ref === null || ref === undefined) return {}
  const s = String(ref).replace(/[–—−]/g, "-").replace(/,/g, "").trim()
  let m = s.match(/(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)/)
  if (m) {
    const lo = Number(m[1])
    const hi = Number(m[2])
    if (Number.isFinite(lo) && Number.isFinite(hi) && hi >= lo) return { lo, hi }
    return {}
  }
  m = s.match(/^<\s*(-?\d+(?:\.\d+)?)/)
  if (m && Number.isFinite(Number(m[1]))) return { hi: Number(m[1]) }
  m = s.match(/^>\s*(-?\d+(?:\.\d+)?)/)
  if (m && Number.isFinite(Number(m[1]))) return { lo: Number(m[1]) }
  return {}
}

export function parseValue(v: unknown): number | null {
  if (v === null || v === undefined) return null
  const m = String(v).replace(/,/g, "").match(/-?\d+(?:\.\d+)?/)
  if (!m) return null
  const n = Number(m[0])
  return Number.isFinite(n) ? n : null
}

// Visual baseline: value marker against the lab's reference range.
// Falls back to plain text when either side doesn't parse.
export function RangeBar({ value, unit, referenceRange, flag }: { value: unknown; unit?: string; referenceRange?: unknown; flag?: string }) {
  const { lo, hi } = parseBaseline(referenceRange)
  const n = parseValue(value)
  if ((lo === undefined && hi === undefined) || n === null) {
    return (
      <span>
        {String(value ?? "—")}{unit ? ` ${unit}` : ""}{" "}
        <span className="mc-sub">(ref {String(referenceRange || "—")})</span>
      </span>
    )
  }
  const spanLo = lo !== undefined ? lo : Math.min(hi as number, n) - Math.abs((hi as number) - n || 1) - 1
  const spanHi = hi !== undefined ? hi : Math.max(lo as number, n) + Math.abs(n - (lo as number) || 1) + 1
  const span = spanHi - spanLo || 1
  const pct = (v: number) => Math.max(2, Math.min(98, ((v - spanLo) / span) * 100))
  const inRange = (lo === undefined || n >= lo) && (hi === undefined || n <= hi)
  const barColor = flag === "critical" ? "#dc2626" : !inRange ? "#d97706" : "#16a34a"
  return (
    <span style={{ display: "inline-block", minWidth: 190, maxWidth: 260, width: "100%" }}>
      <span style={{ fontWeight: 700 }}>
        {String(value)}{unit ? ` ${unit}` : ""}
      </span>{" "}
      <span className="mc-sub" style={{ fontSize: "0.8rem" }}>(ref {String(referenceRange)})</span>
      <span style={{ display: "block", position: "relative", height: 8, borderRadius: 999, background: "#e2e8f0", marginTop: 5 }}>
        {lo !== undefined && hi !== undefined && (
          <span
            style={{
              position: "absolute", top: 0, bottom: 0, left: `${pct(lo)}%`, width: `${Math.max(2, pct(hi) - pct(lo))}%`,
              background: "#bbf7d0", borderRadius: 999,
            }}
          />
        )}
        <span
          title={`${String(value)} vs ref ${String(referenceRange)}`}
          style={{
            position: "absolute", top: -3, bottom: -3, left: `calc(${pct(n)}% - 2px)`, width: 4,
            background: barColor, borderRadius: 2,
          }}
        />
      </span>
    </span>
  )
}
