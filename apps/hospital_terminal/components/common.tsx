import Link from "next/link"
import type { ReactNode } from "react"

/* Shared readable UI primitives for all hospital_terminal pages.
   Server-component friendly (no client hooks). */

export const PRIORITY_META: Record<number, { label: string; short: string; badge: string }> = {
  1: { label: "Critical", short: "L1", badge: "mc-badge mc-badge-l1" },
  2: { label: "High", short: "L2", badge: "mc-badge mc-badge-l2" },
  3: { label: "Medium", short: "L3", badge: "mc-badge mc-badge-l3" },
  4: { label: "Low", short: "L4", badge: "mc-badge mc-badge-l4" },
}

export function priorityMeta(p: number) {
  return PRIORITY_META[p] ?? PRIORITY_META[4]
}

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mc-page-head">
      <div>
        <h1 className="mc-title">{title}</h1>
        {sub && <p className="mc-sub">{sub}</p>}
      </div>
      {actions && <div className="mc-actions">{actions}</div>}
    </div>
  )
}

export function Card({ children, title, sub }: { children: ReactNode; title?: string; sub?: string }) {
  return (
    <section className="mc-card">
      {(title || sub) && (
        <div className="mc-card-head">
          {title && <h2>{title}</h2>}
          {sub && <p>{sub}</p>}
        </div>
      )}
      <div className="mc-card-pad">{children}</div>
    </section>
  )
}

export function Stat({ label, value, color, icon }: { label: ReactNode; value: ReactNode; color?: string; icon?: ReactNode }) {
  return (
    <div className="mc-stat" style={color ? { borderLeftColor: color } : undefined}>
      <div>
        <p className="mc-stat-label">{label}</p>
        <p className="mc-stat-value tnum" style={color ? { color } : undefined}>
          {value}
        </p>
      </div>
      {icon && <div className="mc-stat-ico">{icon}</div>}
    </div>
  )
}

export function PriorityBadge({ level, showLabel }: { level: number; showLabel?: boolean }) {
  const m = priorityMeta(level)
  return (
    <span className={m.badge}>
      {m.short}
      {showLabel ? ` · ${m.label}` : ""}
    </span>
  )
}

export function StatusBadge({ ok, okText, noText }: { ok: boolean; okText: string; noText: string }) {
  return <span className={`mc-badge ${ok ? "mc-badge-green" : "mc-badge-amber"}`}>{ok ? okText : noText}</span>
}

export function Empty({ icon = "", text, hint }: { icon?: ReactNode; text: string; hint?: string }) {
  return (
    <div className="mc-empty">
      {icon ? <span className="mc-empty-ico">{icon}</span> : null}
      {text}
      {hint && <p style={{ fontSize: "0.9rem", marginTop: 6 }}>{hint}</p>}
    </div>
  )
}

export function Btn({
  href,
  onClick,
  color,
  children,
  type,
  disabled,
}: {
  href?: string
  onClick?: () => void
  color?: "primary" | "green" | "red" | "amber" | "gray" | "outline"
  children: ReactNode
  type?: "button" | "submit"
  disabled?: boolean
}) {
  const cls = `mc-btn mc-btn-${color ?? "primary"}`
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    )
  }
  return (
    <button type={type ?? "button"} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mc-field">
      <span className="mc-label">{label}</span>
      {children}
    </label>
  )
}

export function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="mc-kv-label">{label}</div>
      <p className="mc-kv-value">{value}</p>
    </div>
  )
}
