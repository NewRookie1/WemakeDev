"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Phone, Search, X } from "lucide-react";
import {
  AppointmentItem,
  cancelAppointment,
  createSessionId,
  listAppointments,
} from "@/lib/ai-engine";
import { notifyError, confirmAction } from "@/lib/alert";

export default function AiAppointmentsPage() {
  const [sessionId, setSessionId] = useState("");
  const [items, setItems] = useState<AppointmentItem[]>([]);
  const [status, setStatus] = useState(
    "Enter your chat session id, or use the current one.",
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSessionId(createSessionId());
  }, []);

  const load = useCallback(async () => {
    if (!sessionId.trim()) return;
    setBusy(true);
    setStatus("Loading…");
    try {
      const data = await listAppointments(sessionId.trim());
      setItems(data);
      setStatus(
        data.length === 0
          ? "No appointments found. Book one from /ai/map!"
          : `${data.length} appointment(s) loaded.`,
      );
    } catch {
      setStatus("Failed to load appointments — is the AI engine running?");
      setItems([]);
    } finally {
      setBusy(false);
    }
  }, [sessionId]);

  const onCancel = async (apt: AppointmentItem) => {
    const ok = await confirmAction(
      `Cancel the visit at ${apt.facility_name || "this facility"}?`,
      {
        confirmLabel: "Yes, cancel it",
        details: [
          {
            label: "Where",
            value: `${apt.facility_name || "—"} (${apt.facility_type || "—"})`,
          },
          { label: "Ref", value: apt.reference_id || apt._id },
          {
            label: "When",
            value: apt.appointment_dt
              ? new Date(apt.appointment_dt).toLocaleString()
              : "Scheduled",
          },
        ],
      },
    );
    if (!ok) return;
    try {
      await cancelAppointment(apt._id, sessionId);
      setItems((prev) => prev.filter((a) => a._id !== apt._id));
    } catch {
      await notifyError("Could not cancel. Is the AI engine running?");
    }
  };

  return (
    <div>
      <div className="ai-hdr">
        <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CalendarDays size={24} aria-hidden="true" />
          My Appointments
        </h1>
        <p>View and manage your scheduled appointments.</p>
      </div>

      <div className="ai-panel">
        <label className="ai-label">Chat Session ID</label>
        <div className="ai-row">
          <div style={{ position: "relative", maxWidth: 320, width: "100%" }}>
            <Search
              size={16}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            />
            <input
              className="ai-input"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              placeholder="sess_..."
              style={{ maxWidth: 320, paddingLeft: 34 }}
            />
          </div>
          <button
            className="ai-btn"
            disabled={busy || !sessionId.trim()}
            onClick={() => void load()}
          >
            {busy ? "Loading…" : "Load appointments"}
          </button>
        </div>
        <p className="ai-muted" style={{ marginTop: 8 }}>
          {status}
        </p>
      </div>

      {items.map((apt) => (
        <div key={apt._id} className="ai-panel">
          <div className="ai-row" style={{ justifyContent: "space-between" }}>
            <strong>{apt.facility_name || "Facility"}</strong>
            <span className="ai-kv">Ref: {apt.reference_id || apt._id}</span>
          </div>
          <div className="ai-kv">
            {apt.appointment_dt
              ? new Date(apt.appointment_dt).toLocaleString()
              : "Scheduled"}{" "}
            · {apt.distance_km ?? "N/A"} km · {apt.facility_phone || "N/A"} ·
            Status: {apt.status || "scheduled"}
          </div>
          <div className="ai-row" style={{ marginTop: 10 }}>
            {apt.facility_phone && (
              <a
                className="ai-btn ai-btn-ghost"
                href={`tel:${apt.facility_phone.replace(/\s/g, "")}`}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Phone size={16} aria-hidden="true" />
                  Call
                </span>
              </a>
            )}
            {typeof apt.facility_lat === "number" &&
              typeof apt.facility_lng === "number" &&
              apt.facility_lat !== 0 && (
                <a
                  className="ai-btn ai-btn-ghost"
                  href={`https://www.openstreetmap.org/?mlat=${apt.facility_lat}&mlon=${apt.facility_lng}#map=16/${apt.facility_lat}/${apt.facility_lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  OSM ↗
                </a>
              )}
            <button
              className="ai-btn ai-btn-danger"
              onClick={() => void onCancel(apt)}
            >
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <X size={16} aria-hidden="true" />
                Cancel
              </span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
