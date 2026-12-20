"use client"

import { useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from "react"

const PROXIMITY_PX = 70
const MAX_OFFSET_PX = 12
const BUTTON_FACTOR = 0.3
const LABEL_PARALLAX_FACTOR = 0.5 // 1 + 0.5 = 1.5x total screen movement
const RETURN_TRANSITION = "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Applies a subtle magnetic pull toward the pointer within a 70px proximity radius.
 * Respects `(hover: none)` and `prefers-reduced-motion: reduce`.
 */
export function useMagnetic<T extends HTMLElement>() {
  const buttonRef = useRef<T | null>(null)
  const labelRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const el = buttonRef.current
    if (!el) return

    const mq = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
    if (!mq.matches) return

    let rafId = 0
    let active = false

    const reset = () => {
      if (!active) return
      active = false
      el.style.transition = RETURN_TRANSITION
      el.style.transform = "translate3d(0, 0, 0)"
      if (labelRef.current) {
        labelRef.current.style.transition = RETURN_TRANSITION
        labelRef.current.style.transform = "translate3d(0, 0, 0)"
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!mq.matches) {
        reset()
        return
      }
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        const dxEdge = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right)
        const dyEdge = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom)
        const distFromBox = Math.hypot(dxEdge, dyEdge)

        if (distFromBox <= PROXIMITY_PX) {
          const cx = rect.left + rect.width / 2
          const cy = rect.top + rect.height / 2
          const tx = clamp((e.clientX - cx) * BUTTON_FACTOR, -MAX_OFFSET_PX, MAX_OFFSET_PX)
          const ty = clamp((e.clientY - cy) * BUTTON_FACTOR, -MAX_OFFSET_PX, MAX_OFFSET_PX)

          active = true
          el.style.transition = "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)"
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`

          if (labelRef.current) {
            labelRef.current.style.transition = "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)"
            labelRef.current.style.transform = `translate3d(${(tx * LABEL_PARALLAX_FACTOR).toFixed(2)}px, ${(ty * LABEL_PARALLAX_FACTOR).toFixed(2)}px, 0)`
          }
        } else {
          reset()
        }
      })
    }

    const onPointerLeave = () => reset()

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.addEventListener("pointerleave", onPointerLeave)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [])

  return { buttonRef, labelRef }
}

interface MagneticButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
}

export function MagneticButton({ children, className = "", ...props }: MagneticButtonProps) {
  const { buttonRef, labelRef } = useMagnetic<HTMLAnchorElement>()

  return (
    <a ref={buttonRef} className={`magnetic-btn ${className}`.trim()} {...props}>
      <span ref={labelRef} className="magnetic-btn-label">
        {children}
      </span>
    </a>
  )
}
