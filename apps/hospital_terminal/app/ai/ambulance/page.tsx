"use client";

import { useEffect, useState } from "react";
import {
  Ambulance,
  CircleAlert,
  CircleCheck,
  Phone,
  Siren,
} from "lucide-react";
import {
  DEFAULT_LAT,
  DEFAULT_LNG,
  checkAmbulanceAvailability,
  detectLocation,
  dispatchAmbulance,
} from "@/lib/ai-engine";
import { notify } from "@/lib/alert";

export default function AiAmbulancePage() {
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [label, setLabel] = useState("Detecting…");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [condition, setCondition] = useState("");
  const [triageLevel, setTriageLevel] = useState(1);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string>("");
  const [availability, setAvailability] = useState<string>("Not checked yet");

  useEffect(() => {
    detectLocation().then((l) => {
      setLat(l.lat);
      setLng(l.lng);
      setLabel(l.label);
    });
  }, []);

  const onCheck = async () => {
    setAvailability("Checking…");
    try {
      const res = await checkAmbulanceAvailability(lat, lng);
      setAvailability(
        typeof res === "string" ? res : JSON.stringify(res, null, 2),
      );
    } catch {
      setAvailability("Backend unreachable — cannot check live availability.");
    }
  };

  const onDispatch = async () => {
    if (!name.trim() || !phone.trim()) {
      await notify("Please enter your name and contact number first.");
      return;
    }
    setBusy(true);
    setResult("");
    try {
      const res = (await dispatchAmbulance(
        lat,
        lng,
        triageLevel,
        condition || "emergency",
      )) as {
        dispatch_id?: string;
        eta_mins?: number;
        tracking_url?: string;
        cost?: number | string;
      };
      setResult(
        `Dispatched!\nID: ${res.dispatch_id ?? "N/A"}\nETA: ${res.eta_mins ?? "?"} min\nTrack: ${res.tracking_url ?? "—"}\nCost: ${res.cost ?? "—"}\nPatient: ${name}`,
      );
    } catch {
      setResult(
        "❌ Dispatch failed — AI engine backend unreachable. Call 108 directly.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="ai-hdr">
        <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ambulance size={24} aria-hidden="true" />
          Ambulance Service
        </h1>
        <p>
          Location {label} · Direct: <strong>108</strong> / <strong>112</strong>
        </p>
      </div>

      <div className="ai-panel">
        <h3>Fleet Status</h3>
        <p className="ai-muted">
          Live availability from POST /ambulance/availability.
        </p>
        <div className="ai-row">
          <button
            className="ai-btn ai-btn-ghost"
            onClick={() => void onCheck()}
          >
            Check availability
          </button>
        </div>
        <pre
          className="ai-kv"
          style={{ whiteSpace: "pre-wrap", marginTop: 10 }}
        >
          {availability}
        </pre>
      </div>

      <div className="ai-panel">
        <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Phone size={20} aria-hidden="true" />
          Emergency Dispatch
        </h3>
        <p className="ai-muted">
          POST /ambulance/dispatch — same as static dispatchAmb.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <label className="ai-label">Your Name</label>
            <input
              className="ai-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="ai-label">Contact Number</label>
            <input
              className="ai-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 XXXXX XXXXX"
            />
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <label className="ai-label">Condition Description</label>
            <input
              className="ai-input"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="e.g. chest pain, unconscious, bleeding"
            />
          </div>
          <div>
            <label className="ai-label">Triage Level (1–5)</label>
            <select
              className="ai-select"
              value={triageLevel}
              onChange={(e) => setTriageLevel(Number(e.target.value))}
            >
              <option value={1}>1 — Immediate</option>
              <option value={2}>2 — Emergency</option>
              <option value={3}>3 — Urgent</option>
              <option value={4}>4 — Semi-urgent</option>
              <option value={5}>5 — Non-urgent</option>
            </select>
          </div>
        </div>
        <button
          className="ai-btn ai-btn-danger"
          disabled={busy}
          onClick={() => void onDispatch()}
        >
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Siren size={18} aria-hidden="true" />
            {busy ? "Dispatching…" : "Dispatch Ambulance Now"}
          </span>
        </button>
        {result && (
          <div style={{ marginTop: 12 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 6,
              }}
            >
              {/dispatched/i.test(result) ? (
                <CircleCheck size={16} aria-hidden="true" />
              ) : /❌|failed|unreachable/i.test(result) ? (
                <CircleAlert size={16} aria-hidden="true" />
              ) : null}
            </span>
            <pre className="ai-kv" style={{ whiteSpace: "pre-wrap" }}>
              {result}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
