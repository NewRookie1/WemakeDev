"use client";

import { useState } from "react";
import {
  Building2,
  CircleAlert,
  CircleCheck,
  KeyRound,
  Save,
  ShieldCheck,
  Ambulance,
} from "lucide-react";
import { adminListFacilities, adminRemoveFacility } from "@/lib/ai-engine";
import { notify, notifyError, confirmAction } from "@/lib/alert";

// Deploy note: override with NEXT_PUBLIC_AI_ADMIN_PASSWORD. No hint is shown
// on purpose — the old demo hint published the password.
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_AI_ADMIN_PASSWORD || "2580";

export default function AiAdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");
  const [facilities, setFacilities] = useState<Array<Record<string, unknown>>>(
    [],
  );
  const [status, setStatus] = useState("");
  const [rate0, setRate0] = useState("100");
  const [rate5, setRate5] = useState("150");
  const [rate10, setRate10] = useState("200");
  const [resetFac, setResetFac] = useState("");
  const [resetUser, setResetUser] = useState("");
  const [resetPwd, setResetPwd] = useState("");

  const unlock = () => {
    if (pwd === ADMIN_PASSWORD) {
      setUnlocked(true);
      setError("");
      void load();
      try {
        localStorage.setItem("ai_admin_login_time", Date.now().toString());
      } catch {
        // ignore
      }
    } else {
      setError("Invalid password. Contact your platform administrator.");
    }
  };

  const load = async () => {
    setStatus("Loading…");
    try {
      const facs = await adminListFacilities();
      setFacilities(facs);
      setStatus(
        facs.length === 0
          ? "No facilities registered yet."
          : `${facs.length} facilitie(s).`,
      );
    } catch {
      setStatus("Backend unreachable — cannot list facilities.");
      setFacilities([]);
    }
  };

  const remove = async (f: Record<string, unknown>) => {
    const id = String(f.facility_id ?? f.id);
    const ok = await confirmAction(
      `Remove ${String(f.facility_name ?? f.name ?? id)} from the AI network?`,
      {
        confirmLabel: "Yes, remove",
        details: [
          { label: "Facility", value: String(f.facility_name ?? f.name ?? id) },
          { label: "Type", value: String(f.facility_type ?? f.type ?? "—") },
        ],
      },
    );
    if (!ok) return;
    try {
      await adminRemoveFacility(id);
      setFacilities((p) =>
        p.filter((x) => String(x.facility_id ?? x.id) !== id),
      );
    } catch {
      await notifyError("Could not remove facility. Is the AI engine running?");
    }
  };

  if (!unlocked) {
    return (
      <div
        className="ai-panel"
        style={{ maxWidth: 420, margin: "40px auto", textAlign: "center" }}
      >
        <div
          style={{ fontSize: 44, display: "flex", justifyContent: "center" }}
        >
          <KeyRound size={24} aria-hidden="true" />
        </div>
        <h2>Admin Access</h2>
        <p className="ai-muted">
          Same demo gate as static-frontend (requireAdminLogin).
        </p>
        <input
          className="ai-input"
          type="password"
          placeholder="Enter password"
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") unlock();
          }}
        />
        {error && <p style={{ color: "#f43f5e" }}>{error}</p>}
        <div
          className="ai-row"
          style={{ justifyContent: "center", marginTop: 12 }}
        >
          <button className="ai-btn" onClick={unlock}>
            Unlock
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ai-hdr">
        <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <KeyRound size={24} aria-hidden="true" />
          Global Administration
        </h1>
        <p style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {/unreachable|could not|failed/i.test(status) ? (
            <CircleAlert size={16} aria-hidden="true" />
          ) : /facilitie|saved|loaded/i.test(status) ? (
            <CircleCheck size={16} aria-hidden="true" />
          ) : null}{" "}
          {status}
        </p>
      </div>

      <div className="ai-panel">
        <div className="ai-row" style={{ justifyContent: "space-between" }}>
          <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Building2 size={20} aria-hidden="true" />
            Facility Management
          </h3>
          <button className="ai-btn ai-btn-ghost" onClick={() => void load()}>
            ↻ Reload
          </button>
        </div>
        {facilities.map((f, i) => {
          const id = String(f.facility_id ?? f.id ?? i);
          return (
            <div key={id} className="ai-fac">
              <div
                className="ai-row"
                style={{ justifyContent: "space-between" }}
              >
                <strong>{String(f.facility_name ?? f.name ?? id)}</strong>
                <span className="ai-kv">
                  {id} · {String(f.facility_type ?? f.type ?? "")}
                </span>
              </div>
              <div className="ai-row" style={{ marginTop: 8 }}>
                <button
                  className="ai-btn ai-btn-ghost"
                  onClick={() => setResetFac(id)}
                >
                  Set for reset
                </button>
                <button
                  className="ai-btn ai-btn-danger"
                  onClick={() => void remove(f)}
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="ai-panel">
        <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Ambulance size={20} aria-hidden="true" />
          Distance-Based Ambulance Rates
        </h3>
        <p className="ai-muted">
          Static stored these in localStorage; this port keeps the same
          behaviour.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
          }}
        >
          <div>
            <label className="ai-label">0 - 5 KM (₹)</label>
            <input
              className="ai-input"
              value={rate0}
              onChange={(e) => setRate0(e.target.value)}
            />
          </div>
          <div>
            <label className="ai-label">5 - 10 KM (₹)</label>
            <input
              className="ai-input"
              value={rate5}
              onChange={(e) => setRate5(e.target.value)}
            />
          </div>
          <div>
            <label className="ai-label">10+ KM (₹)</label>
            <input
              className="ai-input"
              value={rate10}
              onChange={(e) => setRate10(e.target.value)}
            />
          </div>
        </div>
        <div className="ai-row" style={{ marginTop: 12 }}>
          <button
            className="ai-btn"
            onClick={() => {
              try {
                localStorage.setItem(
                  "ambulance_distance_rates",
                  JSON.stringify({
                    "0-5km": rate0,
                    "5-10km": rate5,
                    "10+km": rate10,
                  }),
                );
                setStatus("Rates saved locally.");
              } catch {
                setStatus("Could not save rates.");
              }
            }}
          >
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Save size={16} aria-hidden="true" />
              Save Rates
            </span>
          </button>
        </div>
      </div>

      <div className="ai-panel">
        <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <ShieldCheck size={20} aria-hidden="true" />
          Staff Password Reset
        </h3>
        <p className="ai-muted">
          Collects the same fields as static; wire to your admin reset endpoint.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
          }}
        >
          <div>
            <label className="ai-label">Facility ID</label>
            <input
              className="ai-input"
              value={resetFac}
              onChange={(e) => setResetFac(e.target.value)}
              placeholder="e.g. hospital_12345"
            />
          </div>
          <div>
            <label className="ai-label">User Email / ID</label>
            <input
              className="ai-input"
              value={resetUser}
              onChange={(e) => setResetUser(e.target.value)}
              placeholder="staff@facility.com"
            />
          </div>
          <div>
            <label className="ai-label">New Password</label>
            <input
              className="ai-input"
              type="password"
              value={resetPwd}
              onChange={(e) => setResetPwd(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        </div>
        <div className="ai-row" style={{ marginTop: 12 }}>
          <button
            className="ai-btn"
            onClick={async () => {
              if (!resetFac || !resetUser || !resetPwd) {
                await notify("Please fill facility, user and new password.");
                return;
              }
              setStatus(
                `Reset queued for ${resetUser} @ ${resetFac} (connect backend to apply).`,
              );
              setResetPwd("");
            }}
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  );
}
