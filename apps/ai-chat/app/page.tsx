import Link from "next/link";
import { Map, MessageCircle, Stethoscope } from "lucide-react";

export default function AiChatHome() {
  return (
    <div>
      <div className="ai-hdr">
        <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Stethoscope size={24} aria-hidden="true" />
          Swasthara
        </h1>
        <p>Triage chat + live facilities map, powered by the AI engine on :8000</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        <Link href="/chat" className="ai-panel" style={{ textDecoration: "none" }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <MessageCircle size={24} aria-hidden="true" />
            AI Triage Chat
          </h3>
          <p className="ai-muted">Describe symptoms, get triage + facility suggestions</p>
        </Link>
        <Link href="/map" className="ai-panel" style={{ textDecoration: "none" }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Map size={24} aria-hidden="true" />
            Facilities Map
          </h3>
          <p className="ai-muted">Hospitals, clinics, labs + routing on vector tiles</p>
        </Link>
      </div>
    </div>
  );
}
