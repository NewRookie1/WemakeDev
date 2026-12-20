"use client"

import type { CSSProperties } from "react";

/* Themed project icons from /public/icons.
 * Single-color glyph SVGs are recolored with a CSS mask so the glyph takes
 * the section's theme color on a soft tinted rounded-square tile.
 * Multicolor illustrations keep their native colors on a neutral tile.
 */

interface SingleIcon {
  file: string
  color: string
  bg: string
}

const SINGLE: Record<string, SingleIcon> = {
  dashboard: { file: "dashboard.svg", color: "#2563eb", bg: "#dbeafe" },
  allocatorHome: { file: "Allocator_home.svg", color: "#475569", bg: "#f1f5f9" },
  queue: { file: "waiting_period_icon.svg", color: "#dc2626", bg: "#fee2e2" },
  beds: { file: "bed.svg", color: "#16a34a", bg: "#dcfce7" },
  assignBed: { file: "bed.svg", color: "#2563eb", bg: "#dbeafe" },
  occupancy: { file: "bed.svg", color: "#d97706", bg: "#ffedd5" },
  transfer: { file: "hospital_ward_icon.svg", color: "#7c3aed", bg: "#ede9fe" },
  patients: { file: "patient.svg", color: "#db2777", bg: "#fce7f3" },
  users: { file: "patient.svg", color: "#475569", bg: "#f1f5f9" },
  appointments: { file: "Appointment.svg", color: "#b45309", bg: "#ffedd5" },
  scheduler: { file: "Schedule.svg", color: "#0891b2", bg: "#cffafe" },
  missed: { file: "Missed_appointment.svg", color: "#dc2626", bg: "#fee2e2" },
  shifts: { file: "waiting_period_icon.svg", color: "#b45309", bg: "#fef3c7" },
  facilities: { file: "hospital_ward_icon.svg", color: "#16a34a", bg: "#dcfce7" },
  wards: { file: "hospital_ward_icon.svg", color: "#4f46e5", bg: "#e0e7ff" },
  hospital: { file: "hospital.svg", color: "#dc2626", bg: "#fee2e2" },
  clinic: { file: "clinic.svg", color: "#2563eb", bg: "#dbeafe" },
  settings: { file: "settings_icon.svg", color: "#111827", bg: "#ffffff" },
  notification: { file: "notification.svg", color: "#65a30d", bg: "#ecfccb" },
}

const NATIVE: Record<string, { file: string; bg: string }> = {
  cases: { file: "case-study-icon.svg", bg: "#eef4f9" },
  prescriptions: { file: "Prescriptions.svg", bg: "#f5f3ff" },
  tests: { file: "Report.svg", bg: "#ecfeff" },
  workflow: { file: "workflow", bg: "#e0f2f1" },
  message: { file: "chat_bubble_icon.svg", bg: "#d9cff7" },
}

export function isAppIcon(name: string): boolean {
  return name in SINGLE || name in NATIVE
}

export function AppIcon({ name, size = 22, tile = 40, tileBg }: { name: string; size?: number; tile?: number; tileBg?: string }) {
  const single = SINGLE[name]
  if (single) {
    const mask = `url(/icons/${single.file}) center / contain no-repeat`
    return (
      <span className="ico-tile" style={{ width: tile, height: tile, background: tileBg ?? single.bg, "--icon-glow": single.color } as CSSProperties} aria-hidden>
        <span
          style={{
            width: size,
            height: size,
            background: single.color,
            WebkitMask: mask,
            mask,
          }}
        />
      </span>
    )
  }
  const native = NATIVE[name]
  if (native) {
    return (
      <span className="ico-tile" style={{ width: tile, height: tile, background: tileBg ?? native.bg, "--icon-glow": "#2dd4bf" } as CSSProperties} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/icons/${native.file}`}
          alt=""
          style={{ width: size, height: size, objectFit: "contain" }}
        />
      </span>
    )
  }
  return <span aria-hidden>{name}</span>
}
