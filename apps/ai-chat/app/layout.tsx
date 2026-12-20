import { Manrope } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { House, LockKeyhole, Map, MessageCircle, Siren } from "lucide-react";
import "./globals.css";
import "@swasthara/ai-ui/ai.css";
import Breadcrumbs from "@/components/Breadcrumbs";

const manrope = Manrope({ subsets: ["latin"] });

// Cross-app links to the hospital terminal. Was hardcoded to
// http://localhost:3000, which sent every deployed visitor to THEIR OWN
// machine. Set NEXT_PUBLIC_TERMINAL_URL in the Amplify console (build-time,
// inlined) — trailing slash optional.
const TERMINAL_URL = (
  process.env.NEXT_PUBLIC_TERMINAL_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const metadata = {
  title: "Swasthara Chat",
  description: "AI triage chat + facilities map",
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

const NAV = [
  { href: "/chat", label: "AI Triage Chat", Icon: MessageCircle },
  { href: "/map", label: "Healthcare Map", Icon: Map },
  { href: "/dispatch", label: "Ambulance Dispatch", Icon: Siren },
];

export default function AiChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={manrope.className}>
      <body className={manrope.className} style={{ fontWeight: 300 }}>
        <div className="ai-shell">
          <aside className="ai-sidebar">
            <div className="ai-brand">
              <Image
                className="swasthara-logo"
                src="/logo.png"
                alt="Swasthara Logo"
                width={48}
                height={48}
                priority
              />
              <Image
                src="/logo_name.png"
                alt="Swasthara"
                width={156}
                height={36}
                style={{
                  display: "block",
                  borderRadius: 6,
                  objectFit: "contain",
                }}
                priority
              />
            </div>
            <nav className="ai-nav">
              <div className="ai-nav-sec">AI Engine standalone</div>
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="ai-ni">
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <item.Icon size={18} aria-hidden="true" />
                    {item.label}
                  </span>
                </Link>
              ))}
              <div className="ai-nav-sec">Platform</div>
              <a href={`${TERMINAL_URL}/`} className="ai-ni">
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <House size={16} aria-hidden="true" />
                  Swasthara Home
                </span>
              </a>
              <a href={`${TERMINAL_URL}/facility/login`} className="ai-ni">
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <LockKeyhole size={16} aria-hidden="true" />
                  Facility Login
                </span>
              </a>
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
          <div className="ai-main">
            <Breadcrumbs />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
