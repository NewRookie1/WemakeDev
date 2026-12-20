"use client"

import { useEffect, useState } from "react"
import { subscribeAlert, dismissAlert, type AlertRequest } from "@/lib/alert"

const KIND_STYLE: Record<string, { title: string; accent: string; okLabel: string; okClass: string }> = {
  info: { title: "Information", accent: "#2563eb", okLabel: "OK", okClass: "mc-btn-primary" },
  success: { title: "Success", accent: "#16a34a", okLabel: "Done", okClass: "mc-btn-green" },
  error: { title: "Something went wrong", accent: "#dc2626", okLabel: "OK", okClass: "mc-btn-red" },
  confirm: { title: "Please confirm", accent: "#d97706", okLabel: "Yes, do it", okClass: "mc-btn-red" },
  prompt: { title: "Input needed", accent: "#2563eb", okLabel: "Save", okClass: "mc-btn-primary" },
}

/* Mounted once in the root layout. Renders the app's custom dialog
 * box (no native browser alert/confirm/prompt anywhere). */
export function AlertHost() {
  const [req, setReq] = useState<AlertRequest | null>(null)
  const [input, setInput] = useState("")

  useEffect(() => subscribeAlert(setReq), [])

  useEffect(() => {
    setInput(req?.defaultValue ?? "")
  }, [req?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Escape closes dialogs that have a cancel path
  useEffect(() => {
    if (!req || (req.kind !== "confirm" && req.kind !== "prompt")) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissAlert(req.kind === "prompt" ? null : false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [req])

  if (!req) return null

  const style = KIND_STYLE[req.kind]
  const showCancel = req.kind === "confirm" || req.kind === "prompt"

  const submitPrompt = () => dismissAlert(input)

  return (
    <div className="mc-modal-veil" role="presentation" aria-live="polite" onClick={() => showCancel && dismissAlert(req.kind === "prompt" ? null : false)}>
      <div
        className="mc-modal"
        role="alertdialog"
        aria-label={style.title}
        onClick={(e) => e.stopPropagation()}
        style={{ width: 440, padding: 0, overflow: "hidden" }}
      >
        <div style={{ height: 5, background: style.accent }} />
        <div style={{ padding: "22px 26px 26px" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#0f172a" }}>{style.title}</h2>
          <p style={{ fontSize: "1rem", lineHeight: 1.65, color: "#334155", margin: "10px 0 0", whiteSpace: "pre-wrap" }}>
            {req.message}
          </p>

          {req.details && req.details.length > 0 && (
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px", marginTop: 16, textAlign: "left" }}>
              {req.details.map((d, i) => (
                <div key={i} style={{ display: "flex", gap: 10, padding: "5px 0", borderBottom: i < (req.details?.length ?? 0) - 1 ? "1px solid #eef2f7" : "none" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", minWidth: 86 }}>
                    {d.label}
                  </span>
                  <span style={{ fontWeight: 600, color: "#0f172a" }}>{d.value}</span>
                </div>
              ))}
            </div>
          )}

          {req.kind === "prompt" && (
            <input
              autoFocus
              className="mc-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitPrompt()
              }}
              style={{ marginTop: 16 }}
            />
          )}

          <div className="mc-actions" style={{ justifyContent: "flex-end", marginTop: 22 }}>
            {showCancel && (
              <button onClick={() => dismissAlert(req.kind === "prompt" ? null : false)} className="mc-btn mc-btn-outline">
                Cancel
              </button>
            )}
            <button
              onClick={() => (req.kind === "prompt" ? submitPrompt() : dismissAlert(req.kind === "confirm" ? true : null))}
              className={`mc-btn ${style.okClass}`}
            >
              {req.kind === "confirm" && req.confirmLabel ? req.confirmLabel : style.okLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
