"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { homeForRole } from "@/lib/route-home"
import terminalIcon from "../icon.png"
import { CircleAlert, FlaskConical, Hospital, Hourglass, Stethoscope } from "lucide-react"

type FacilityKind = "lab" | "clinic" | "hospital"

type VerifiedReferral = {
  session_id: string
  triage_level?: number | null
  facility_name?: string | null
}

type FacilityConfig = {
  kind: FacilityKind
  title: string
  digitsLabel: string
  maxLen: number
  hint: string
  accent: string
  accentHover: string
  accentRing: string
  demo: {
    label: string
    mpin: string
  }
}

const FACILITIES: Record<FacilityKind, FacilityConfig> = {
  lab: {
    kind: "lab",
    title: "Private Lab",
    digitsLabel: "4-digit MPIN",
    maxLen: 4,
    hint: "Lab technicians — appointments, tests & results",
    accent: "#0F766E",
    accentHover: "#115E59",
    accentRing: "rgba(15, 118, 110, 0.16)",
    demo: { label: "Ravi Menon, Lab Tech", mpin: "7001" },
  },
  clinic: {
    kind: "clinic",
    title: "Clinic / OPD",
    digitsLabel: "4-digit MPIN",
    maxLen: 4,
    hint: "OPD doctors — visits, calendar & case files",
    accent: "#1D4ED8",
    accentHover: "#1E40AF",
    accentRing: "rgba(29, 78, 216, 0.16)",
    demo: { label: "Dr. Meera Iyer", mpin: "6001" },
  },
  hospital: {
    kind: "hospital",
    title: "Hospital",
    digitsLabel: "6-digit MPIN",
    maxLen: 6,
    hint: "Hospital staff — full terminal incl. beds",
    accent: "#047857",
    accentHover: "#065F46",
    accentRing: "rgba(4, 120, 87, 0.16)",
    demo: { label: "Dr. Priya Sharma", mpin: "111001" },
  },
}

const FACILITY_ORDER: FacilityKind[] = ["lab", "clinic", "hospital"]

function FacilityIcon({ kind }: { kind: FacilityKind }) {
  if (kind === "lab") return <FlaskConical size={18} strokeWidth={1.75} aria-hidden="true" />
  if (kind === "clinic") return <Stethoscope size={18} strokeWidth={1.75} aria-hidden="true" />
  return <Hospital size={18} strokeWidth={1.75} aria-hidden="true" />
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const typeParam = searchParams.get("type")

  const initialFacility: FacilityKind =
    typeParam === "lab"
      ? "lab"
      : typeParam === "hospital" || typeParam === "pharmacy"
        ? "hospital"
        : "clinic"

  const [activeFacility, setActiveFacility] = useState<FacilityKind>(initialFacility)
  const [loading, setLoading] = useState<FacilityKind | null>(null)
  const [error, setError] = useState("")
  const [iconFailed, setIconFailed] = useState(false)

  const [pins, setPins] = useState<Record<FacilityKind, string>>({
    lab: "",
    clinic: "",
    hospital: "",
  })

  const slotRefs = useRef<Array<HTMLInputElement | null>>([])

  // Door hints from the landing page (/facility/login?type=pharmacy etc.).
  const facilityHint = ((): string | null => {
    switch (typeParam) {
      case "hospital":
        return "Hospital staff — use the Hospital box below (6-digit MPIN)."
      case "clinic":
        return "Clinic / OPD — use the Clinic / OPD box below (4-digit MPIN)."
      case "lab":
        return "Test lab — use the Private Lab box below (4-digit MPIN)."
      case "pharmacy":
        return "Pharmacy — pharmacists use the Hospital box (6-digit MPIN) and land on the pharmacy desk."
      default:
        return null
    }
  })()

  const referralSource = searchParams.get("source")
  const referralToken = searchParams.get("referral_token")
  const [referral, setReferral] = useState<VerifiedReferral | null>(null)
  const [referralError, setReferralError] = useState("")

  useEffect(() => {
    const verifyReferral = async () => {
      if (!referralToken || referralSource !== "swasthara-chatbot") return
      try {
        const response = await fetch(`/api/swasthara/referral/verify?token=${encodeURIComponent(referralToken)}`)
        const data = await response.json()
        if (!response.ok || !data?.success) {
          setReferralError(data?.message || "Invalid referral token")
          return
        }
        setReferral(data.referral)
      } catch {
        setReferralError("Unable to verify referral token")
      }
    }
    verifyReferral()
  }, [referralSource, referralToken])

  const current = FACILITIES[activeFacility]
  const currentPin = pins[activeFacility]

  const setCurrentPin = (nextValue: string) => {
    const clean = nextValue.replace(/\D/g, "").slice(0, current.maxLen)
    setPins((prev) => ({ ...prev, [activeFacility]: clean }))
  }

  const handleLogin = async (type: FacilityKind, mpin: string) => {
    if (!mpin) {
      setError("Please enter your MPIN")
      return
    }
    setLoading(type)
    setError("")

    const result = await signIn("credentials", { mpin, type, redirect: false })

    if (result?.error) {
      setError(result.error || "Invalid MPIN credentials")
      setLoading(null)
      return
    }

    // Role-aware landing (shared router: lib/route-home.ts): a doctor must
    // never drop onto the admin dashboard. Lab/clinic boxes already admit
    // only their own staff; the hospital box routes by role + facilityType.
    let home = type === "lab" ? "/lab" : type === "clinic" ? "/clinic" : "/dashboard"
    if (type === "hospital") {
      try {
        const s = await fetch("/api/auth/session").then((r) => r.json()).catch(() => null)
        home = homeForRole(s?.user?.role, s?.user?.facilityType)
      } catch {
        // fall through to the default home
      }
    }
    router.push(searchParams.get("callbackUrl") || home)
    router.refresh()
  }

  const handleSlotChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "")
    if (!digits) {
      const chars = currentPin.split("")
      chars[index] = ""
      setCurrentPin(chars.join(""))
      return
    }

    if (digits.length > 1) {
      const merged = (currentPin.slice(0, index) + digits).slice(0, current.maxLen)
      setCurrentPin(merged)
      const nextFocus = Math.min(merged.length, current.maxLen - 1)
      slotRefs.current[nextFocus]?.focus()
      return
    }

    const chars = Array.from({ length: current.maxLen }, (_, i) => currentPin[i] ?? "")
    chars[index] = digits
    setCurrentPin(chars.join("").replace(/\s/g, ""))
    if (index < current.maxLen - 1) {
      slotRefs.current[index + 1]?.focus()
    }
  }

  const handleSlotKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (currentPin[index]) {
        const chars = Array.from({ length: current.maxLen }, (_, i) => currentPin[i] ?? "")
        chars[index] = ""
        setCurrentPin(chars.join(""))
        e.preventDefault()
      } else if (index > 0) {
        const chars = Array.from({ length: current.maxLen }, (_, i) => currentPin[i] ?? "")
        chars[index - 1] = ""
        setCurrentPin(chars.join(""))
        slotRefs.current[index - 1]?.focus()
        e.preventDefault()
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      slotRefs.current[index - 1]?.focus()
      e.preventDefault()
    } else if (e.key === "ArrowRight" && index < current.maxLen - 1) {
      slotRefs.current[index + 1]?.focus()
      e.preventDefault()
    }
  }

  const handleSlotPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, current.maxLen)
    if (!pasted) return
    e.preventDefault()
    setCurrentPin(pasted)
    const nextFocus = Math.min(pasted.length - 1, current.maxLen - 1)
    if (nextFocus >= 0) slotRefs.current[nextFocus]?.focus()
  }

  const selectFacility = (kind: FacilityKind) => {
    setError("")
    setActiveFacility(kind)
  }

  return (
    <main
      className="term-login-root"
      style={
        {
          "--term-accent": current.accent,
          "--term-accent-hover": current.accentHover,
          "--term-accent-ring": current.accentRing,
        } as React.CSSProperties
      }
    >
      <style>{`
        .term-login-root {
          position: relative;
          min-height: 100dvh;
          color: #0F172A;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 20px;
          font-family: "aktiv-grotesk", "Aktiv Grotesk", "Helvetica Neue", Helvetica, Arial, sans-serif;
        }
        .term-bg {
          position: fixed;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
          background:
            radial-gradient(ellipse 85% 50% at 50% 0%, rgba(8, 10, 32, 0.88) 0%, rgba(27, 20, 100, 0.52) 55%, transparent 100%),
            linear-gradient(145deg, #161054 0%, #0B3C49 36%, #3A1563 70%, #142850 100%);
        }
        .term-bg::before {
          content: "";
          position: absolute;
          inset: -25%;
          background:
            radial-gradient(circle at 18% 74%, rgba(61, 214, 245, 0.55) 0%, transparent 42%),
            radial-gradient(circle at 84% 24%, rgba(233, 75, 216, 0.52) 0%, transparent 44%),
            radial-gradient(circle at 72% 84%, rgba(140, 245, 194, 0.48) 0%, transparent 42%),
            radial-gradient(circle at 16% 24%, rgba(255, 180, 138, 0.42) 0%, transparent 40%),
            radial-gradient(circle at 50% 52%, rgba(139, 92, 246, 0.45) 0%, transparent 46%),
            radial-gradient(circle at 38% 88%, rgba(251, 113, 133, 0.38) 0%, transparent 40%),
            radial-gradient(circle at 88% 60%, rgba(56, 189, 248, 0.44) 0%, transparent 42%),
            conic-gradient(
              from 120deg at 50% 52%,
              rgba(61, 214, 245, 0.28),
              rgba(139, 92, 246, 0.32),
              rgba(233, 75, 216, 0.3),
              rgba(255, 180, 138, 0.24),
              rgba(140, 245, 194, 0.28),
              rgba(56, 189, 248, 0.26),
              rgba(61, 214, 245, 0.28)
            );
          filter: blur(44px) saturate(1.25);
          will-change: transform, opacity;
          animation: term-iridescent-drift 38s ease-in-out infinite alternate;
        }
        .term-bg-prism {
          position: absolute;
          inset: -20%;
          background:
            radial-gradient(ellipse 55% 40% at 30% 42%, rgba(52, 211, 153, 0.28) 0%, transparent 65%),
            radial-gradient(ellipse 50% 38% at 74% 58%, rgba(244, 114, 182, 0.3) 0%, transparent 65%),
            linear-gradient(
              115deg,
              transparent 15%,
              rgba(61, 214, 245, 0.22) 32%,
              rgba(168, 85, 247, 0.24) 48%,
              rgba(251, 191, 36, 0.16) 64%,
              rgba(140, 245, 194, 0.22) 80%,
              transparent 92%
            );
          mix-blend-mode: screen;
          filter: blur(56px);
          will-change: transform, opacity;
          animation: term-iridescent-prism 28s ease-in-out infinite alternate;
        }
        .term-bg::after {
          content: "";
          position: absolute;
          inset: 0;
          opacity: 0.05;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        @keyframes term-iridescent-drift {
          0% {
            transform: translate3d(-4%, -2%, 0) scale(1) rotate(0deg);
            opacity: 0.9;
          }
          50% {
            transform: translate3d(3%, 3%, 0) scale(1.08) rotate(6deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(-2%, 4%, 0) scale(1.03) rotate(-5deg);
            opacity: 0.92;
          }
        }
        @keyframes term-iridescent-prism {
          0% {
            transform: translate3d(3%, -3%, 0) scale(1.02) rotate(-4deg);
            opacity: 0.72;
          }
          50% {
            transform: translate3d(-4%, 2%, 0) scale(1.08) rotate(4deg);
            opacity: 0.95;
          }
          100% {
            transform: translate3d(2%, 4%, 0) scale(1) rotate(-2deg);
            opacity: 0.78;
          }
        }
        .term-login-shell {
          width: 100%;
          max-width: 480px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .term-header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        .term-mark {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #EFF6FF;
          border: 1px solid #BFDBFE;
          padding: 4px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #2563EB;
          margin-bottom: 4px;
          overflow: hidden;
        }
        .term-mark-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 8px;
          display: block;
        }
        .term-title {
          margin: 0;
          font-size: 1.625rem;
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.2;
          color: #FFFFFF;
          text-shadow: 0 2px 16px rgba(0, 0, 0, 0.35);
        }
        .term-subtitle {
          margin: 0;
          font-size: 0.9375rem;
          font-weight: 400;
          color: rgba(241, 245, 249, 0.85);
          line-height: 1.4;
        }
        .term-back-link {
          margin-top: 2px;
          font-size: 0.8125rem;
          font-weight: 500;
          color: rgba(226, 232, 240, 0.85);
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .term-back-link:hover {
          color: #FFFFFF;
        }
        .term-back-link:focus-visible {
          outline: 2px solid #FFFFFF;
          outline-offset: 2px;
          border-radius: 4px;
        }
        .term-notice {
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.8125rem;
          line-height: 1.45;
          border: 1px solid #E2E6EC;
          background: #FFFFFF;
          color: #0F172A;
        }
        .term-notice--info {
          background: #F1F5F9;
          border-color: #CBD5E1;
          color: #334155;
        }
        .term-notice--error {
          background: #FEF2F2;
          border-color: #FECACA;
          color: #991B1B;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .term-mono {
          font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace;
          font-variant-numeric: tabular-nums;
        }
        .term-switcher {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
          padding: 4px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 10px;
        }
        .term-tab {
          appearance: none;
          border: 1.5px solid transparent;
          background: transparent;
          color: rgba(241, 245, 249, 0.84);
          font-size: 0.8125rem;
          font-weight: 500;
          padding: 8px 10px;
          border-radius: 7px;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
        }
        .term-tab:hover {
          color: #FFFFFF;
        }
        .term-tab[aria-selected="true"] {
          background: #FFFFFF;
          color: #0F172A;
          font-weight: 600;
          border-color: rgba(255, 255, 255, 0.6);
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
        }
        .term-tab:focus-visible {
          outline: 2px solid #FFFFFF;
          outline-offset: 1px;
        }
        .term-card {
          background: #FFFFFF;
          border: 1px solid #E2E6EC;
          border-radius: 12px;
          padding: 28px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .term-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .term-card-id {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .term-card-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #F8FAFC;
          border: 1px solid #E2E6EC;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .term-card-title {
          margin: 0;
          font-size: 1.0625rem;
          font-weight: 600;
          color: #0F172A;
          letter-spacing: -0.01em;
        }
        .term-len-badge {
          font-size: 0.75rem;
          font-weight: 500;
          color: #475569;
          background: #F8FAFC;
          border: 1px solid #E2E6EC;
          border-radius: 6px;
          padding: 3px 8px;
          white-space: nowrap;
        }
        .term-card-hint {
          margin: -10px 0 0;
          font-size: 0.875rem;
          color: #475569;
          line-height: 1.45;
        }
        .term-pin-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .term-slots {
          display: grid;
          grid-template-columns: repeat(var(--slot-count, 4), minmax(0, 1fr));
          gap: 10px;
        }
        .term-slot {
          width: 100%;
          height: 52px;
          text-align: center;
          font-size: 1.375rem;
          font-weight: 600;
          color: #0F172A;
          background: #F8FAFC;
          border: 1px solid #CBD5E1;
          border-radius: 8px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .term-slot::placeholder {
          color: #94A3B8;
        }
        .term-slot:focus {
          background: #FFFFFF;
          border-color: var(--term-accent);
          box-shadow: 0 0 0 3px var(--term-accent-ring);
        }
        .term-cta {
          width: 100%;
          height: 44px;
          border: none;
          border-radius: 8px;
          background: var(--term-accent);
          color: #FFFFFF;
          font-size: 0.9375rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background-color 0.15s ease, opacity 0.15s ease;
        }
        .term-cta:hover:not(:disabled) {
          background: var(--term-accent-hover);
        }
        .term-cta:focus-visible {
          outline: 2px solid var(--term-accent);
          outline-offset: 2px;
        }
        .term-cta:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }
        .term-demo-bar {
          padding-top: 16px;
          border-top: 1px solid #E2E6EC;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          background: transparent;
          border-left: none;
          border-right: none;
          border-bottom: none;
          padding-left: 0;
          padding-right: 0;
          padding-bottom: 0;
          cursor: pointer;
          text-align: left;
          color: #475569;
          font-size: 0.8125rem;
        }
        .term-demo-bar:hover .term-demo-cue {
          color: #0F172A;
        }
        .term-demo-bar:focus-visible {
          outline: 2px solid #0F172A;
          outline-offset: 4px;
          border-radius: 4px;
        }
        .term-demo-bar:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .term-demo-left {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .term-demo-code {
          font-size: 0.75rem;
          font-weight: 600;
          color: #0F172A;
          background: #F1F5F9;
          border: 1px solid #E2E6EC;
          border-radius: 5px;
          padding: 2px 6px;
          flex-shrink: 0;
        }
        .term-demo-cue {
          font-size: 0.75rem;
          color: #64748B;
          white-space: nowrap;
          flex-shrink: 0;
          transition: color 0.15s ease;
        }
        .term-footer {
          text-align: center;
          font-size: 0.8125rem;
          color: rgba(226, 232, 240, 0.85);
          margin: 0;
          line-height: 1.5;
        }
        .term-footer-link {
          color: #FFFFFF;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .term-footer-link:hover {
          color: #93C5FD;
        }
        .term-footer-link:focus-visible {
          outline: 2px solid #FFFFFF;
          outline-offset: 2px;
          border-radius: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .term-bg::before,
          .term-bg-prism {
            animation: none;
          }
        }
        @media (max-width: 480px) {
          .term-card {
            padding: 22px 18px;
          }
          .term-slot {
            height: 46px;
            font-size: 1.25rem;
          }
          .term-demo-bar {
            flex-wrap: wrap;
          }
        }
      `}</style>

      <div className="term-bg" aria-hidden="true">
        <div className="term-bg-prism" />
      </div>

      <div className="term-login-shell">
        <header className="term-header">
          <div className="term-mark" aria-hidden="true">
            {iconFailed ? (
              <Hospital size={22} strokeWidth={1.75} />
            ) : (
              <Image
                src={terminalIcon}
                alt=""
                width={40}
                height={40}
                priority
                className="term-mark-img"
                onError={() => setIconFailed(true)}
              />
            )}
          </div>
          <h1 className="term-title">Swasthara Terminal</h1>
          <p className="term-subtitle">Type your facility MPIN to start work</p>
          <Link href="/" className="term-back-link">
            ← Back to Swasthara home
          </Link>
        </header>

        {referralSource === "swasthara-chatbot" && referral && (
          <div className="term-notice term-notice--info">
            <strong>Incoming patient referral</strong>
            <br />
            Session <span className="term-mono">{referral.session_id}</span> · Triage L{referral.triage_level ?? "?"} ·{" "}
            {referral.facility_name || "no facility selected"}
          </div>
        )}

        {referralSource === "swasthara-chatbot" && referralError && (
          <div className="term-notice term-notice--error">
            <CircleAlert size={15} aria-hidden="true" />
            <span>Referral check failed: {referralError}</span>
          </div>
        )}

        {facilityHint && (
          <div className="term-notice term-notice--info" role="note">
            {facilityHint}
          </div>
        )}

        {error && (
          <div className="term-notice term-notice--error" role="alert">
            <CircleAlert size={15} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="term-switcher" role="tablist" aria-label="Select facility type">
          {FACILITY_ORDER.map((kind) => {
            const item = FACILITIES[kind]
            const isSelected = activeFacility === kind
            return (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`panel-${kind}`}
                id={`tab-${kind}`}
                className="term-tab"
                onClick={() => selectFacility(kind)}
              >
                {item.title}
              </button>
            )
          })}
        </div>

        <section
          className="term-card"
          role="tabpanel"
          id={`panel-${current.kind}`}
          aria-labelledby={`tab-${current.kind}`}
        >
          <div className="term-card-top">
            <div className="term-card-id">
              <span className="term-card-icon">
                <FacilityIcon kind={current.kind} />
              </span>
              <h2 className="term-card-title">{current.title}</h2>
            </div>
            <span className="term-len-badge term-mono">{current.digitsLabel}</span>
          </div>

          <p className="term-card-hint">{current.hint}</p>

          <form
            className="term-pin-form"
            onSubmit={(e) => {
              e.preventDefault()
              void handleLogin(current.kind, currentPin)
            }}
          >
            <div
              className="term-slots"
              style={{ "--slot-count": current.maxLen } as React.CSSProperties}
            >
              {Array.from({ length: current.maxLen }, (_, idx) => (
                <input
                  key={`${current.kind}-${idx}`}
                  ref={(el) => {
                    slotRefs.current[idx] = el
                  }}
                  type="password"
                  inputMode="numeric"
                  autoComplete={current.kind === "hospital" && idx === 0 ? "current-password" : "off"}
                  maxLength={1}
                  value={currentPin[idx] ?? ""}
                  placeholder="•"
                  aria-label={`${current.title} MPIN digit ${idx + 1} of ${current.maxLen}`}
                  className="term-slot term-mono"
                  onChange={(e) => handleSlotChange(idx, e.target.value)}
                  onKeyDown={(e) => handleSlotKeyDown(idx, e)}
                  onPaste={handleSlotPaste}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading !== null || currentPin.length < current.maxLen}
              className="term-cta"
            >
              {loading === current.kind ? (
                <>
                  <Hourglass size={16} aria-hidden="true" />
                  <span>Checking…</span>
                </>
              ) : (
                "Unlock Terminal →"
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setError("")
              setCurrentPin(current.demo.mpin)
            }}
            disabled={loading !== null}
            className="term-demo-bar"
            title="Fill the demo MPIN"
          >
            <span className="term-demo-left">
              <span>Demo: {current.demo.label}</span>
              <span className="term-demo-code term-mono">{current.demo.mpin}</span>
            </span>
            <span className="term-demo-cue">tap to fill</span>
          </button>
        </section>

        <p className="term-footer">
          Use the MPIN issued by your hospital admin · New facility?{" "}
          <Link href="/register" className="term-footer-link">
            register here
          </Link>
        </p>
      </div>
    </main>
  )
}
