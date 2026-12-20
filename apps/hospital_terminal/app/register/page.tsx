import Link from "next/link";
import { NotepadText, Hospital, Stethoscope, UserRoundPlus } from "lucide-react";

// Registration hub — every user type enters here:
//   /register/facility  hospital / clinic / lab (+ first admin)
//   /register/doctor    doctor (full profile wizard)
//   /register/staff     every other staff role (pharmacist, lab technician,
//                       receptionist, HR, admin, view-only user)
// Legacy deep links /register/hospital and /register/doctor are unchanged.
export default function RegisterHome() {
  return (
    <main className="mc-page mc-stack">
      <style>{`
        .reg-card { transition: transform .15s ease; cursor: pointer; }
        .reg-card:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(15,23,42,.15); }
        .reg-card:active { transform: translateY(0) scale(.98); }
      `}</style>
      <div style={{ textAlign: "center", padding: "24px 0 8px" }}>
        <h1 className="mc-title" style={{ fontSize: "2.2rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <NotepadText size={24} aria-hidden="true" />Join Swasthara
        </h1>
        <p className="mc-sub">Register in a minute — records land in the shared database, so the terminal, pharmacy and HR see them instantly.</p>
        <p className="mc-sub">
          <Link href="/" style={{ color: "#2563eb", fontWeight: 700 }}>← Back to Swasthara home</Link>
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        <Link href="/register/facility" className="mc-card mc-card-pad reg-card" style={{ textDecoration: "none", background: "#fef2f2", border: "1.5px solid #fca5a566", borderTop: "6px solid #dc2626" }}>
          <div style={{ color: "#dc2626", marginBottom: 8 }}>
            <Hospital size={28} aria-hidden="true" />
          </div>
          <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#dc2626" }}>Register Facility</div>
          <div className="mc-sub">Hospital, clinic or test lab + its first admin MPIN</div>
          <div className="mc-actions" style={{ marginTop: 10 }}>
            <span className="mc-badge mc-badge-red">Hospital</span>
            <span className="mc-badge mc-badge-red">Clinic</span>
            <span className="mc-badge mc-badge-red">Test lab</span>
          </div>
        </Link>
        <Link href="/register/doctor" className="mc-card mc-card-pad reg-card" style={{ textDecoration: "none", background: "#eff6ff", border: "1.5px solid #93c5fd66", borderTop: "6px solid #2563eb" }}>
          <div style={{ color: "#2563eb", marginBottom: 8 }}>
            <Stethoscope size={28} aria-hidden="true" />
          </div>
          <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#2563eb" }}>Register Doctor</div>
          <div className="mc-sub">Join an existing facility with your own MPIN — full profile wizard</div>
        </Link>
        <Link href="/register/staff" className="mc-card mc-card-pad reg-card" style={{ textDecoration: "none", background: "#f0fdf4", border: "1.5px solid #86efac66", borderTop: "6px solid #16a34a" }}>
          <div style={{ color: "#16a34a", marginBottom: 8 }}>
            <UserRoundPlus size={28} aria-hidden="true" />
          </div>
          <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#16a34a" }}>Register Staff (all other users)</div>
          <div className="mc-sub">Pharmacist, lab technician, receptionist, HR, admin &amp; view-only users — pick a facility + role + MPIN</div>
        </Link>
      </div>
      <p className="mc-sub" style={{ textAlign: "center" }}>
        After registering, log in at the <Link href="/facility/login" style={{ color: "#2563eb", fontWeight: 700 }}>facility login</Link> —
        you are routed straight to your panel.
      </p>
    </main>
  );
}
