import Image from "next/image";
import Link from "next/link";
import { Ambulance, CalendarDays, Hospital, KeyRound, Laptop, LockKeyhole, Map, MessageCircle } from "lucide-react";
import "./ai.css";

const NAV = [
  { href: "/ai/chat", label: "AI Triage Chat", Icon: MessageCircle },
  { href: "/ai/map", label: "Full Map", Icon: Map },
  { href: "/ai/ambulance", label: "Ambulance", Icon: Ambulance },
  { href: "/ai/appointments", label: "Appointments", Icon: CalendarDays },
  { href: "/ai/registration", label: "Register Facility", Icon: Hospital },
  { href: "/ai/admin", label: "Global Admin", Icon: KeyRound },
];

/*
 * Standalone layout for the /ai section (ported from static-frontend).
 * Intentionally self-contained: it does NOT import the shared Sidebar or
 * any existing page/layout so no existing routes are affected.
 */
export default function AiLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ai-shell">
      <aside className="ai-sidebar">
        <div className="ai-brand">
          <Image className="swasthara-logo" src="/logo.png" alt="Swasthara logo" width={48} height={48} priority />
          <Image src="/logo_name.png" alt="Swasthara" width={156} height={36} style={{ display: "block", borderRadius: 6, objectFit: "contain" }} priority />
          <span style={{ color: "#64748b", fontSize: "1rem" }}>AI</span>
        </div>
        <nav className="ai-nav">
          <div className="ai-nav-sec">AI Engine (standalone port)</div>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="ai-ni">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <item.Icon size={18} aria-hidden="true" />
                {item.label}
              </span>
            </Link>
          ))}
          <div className="ai-nav-sec">Hospital Terminal</div>
          <Link href="/dashboard" className="ai-ni">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Laptop size={16} aria-hidden="true" />
              Back to Dashboard
            </span>
          </Link>
          <Link href="/login" className="ai-ni">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <LockKeyhole size={16} aria-hidden="true" />
              Staff Login
            </span>
          </Link>
        </nav>
        <div className="ai-side-foot">
          <div className="ai-online">
            <span className="ai-dot" /> AI Models Online
          </div>
          <small>GNN • ANN • Decision Tree</small>
          <br />
          <small>ICD-10-CM 2026</small>
        </div>
      </aside>
      <div className="ai-main">{children}</div>
    </div>
  );
}
