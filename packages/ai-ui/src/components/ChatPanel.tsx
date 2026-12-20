"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppIcon } from "@/components/icon";
import {
  BatteryLow,
  Brain,
  CircleCheck,
  HeartPulse,
  Laptop,
  Siren,
  Stethoscope,
  Thermometer,
  UserRound,
} from "lucide-react";
import { StomachIcon } from "@/components/icons";
import {
  AI_ENGINE_BASE_URL,
  ChatMessage,
  ChatResponse,
  DEFAULT_LAT,
  DEFAULT_LNG,
  FacilityItem,
  GREETING,
  QUICK_PROMPTS,
  createSessionId,
  detectLocationOnce,
  fetchNearbyFacilities,
  generateReferral,
  nowTime,
  renderMarkdownLite,
  selectFacility,
  sendChatMessage,
} from "@swasthara/core/ai-engine";
import { raiseIncident } from "../lib/dispatch-api";

const EMERGENCY_TEXT = `**EMERGENCY MODE ACTIVATED**\n\nI've received your emergency call. Tell me immediately:\n• What is happening?\n• Are you conscious?\n• Exact location?\n\nDescribe what's happening now — I'll triage you and open nearby facilities.\n\nDirect line: **108**`;

const PROMPT_ICONS = [HeartPulse, Brain, Thermometer, StomachIcon, BatteryLow];

/** Triage level → dispatch severity (the sim only understands these three). */
function severityForLevel(level: number): "critical" | "high" | "moderate" {
  if (level <= 1) return "critical";
  if (level <= 2) return "high";
  return "moderate";
}

/** Emergency language the patient may type (mirrors the engine's own list).
 *  The YES/NO dispatch offer must not depend on the backend's separate
 *  fleet being nearby — the in-process simulation dispatches anywhere. */
const EMERGENCY_HINTS = [
  "chest pain",
  "crushing",
  "difficulty breathing",
  "can't breathe",
  "not breathing",
  "heart attack",
  "stroke",
  "unconscious",
  "severe bleeding",
  "overdose",
  "help me",
  "emergency",
  "collapsed",
  "seizure",
];

function looksLikeEmergency(text: string): boolean {
  const t = text.toLowerCase();
  return EMERGENCY_HINTS.some((h) => t.includes(h));
}

/** "19.07, 72.87 · Andheri, Maharashtra · ±12m" → "Andheri, Maharashtra". */
function areaFromLabel(label: string): string {
  return (label.split(" · ")[1] || label).trim();
}

function triageSeverityLabel(level: number): string {
  if (level <= 1) return "Emergency (Level 1)";
  if (level <= 2) return `Urgent (Level ${level})`;
  if (level <= 3) return `Urgent (Level ${level})`;
  return `Routine (Level ${level})`;
}

function Bubble({ text }: { text: string }) {
  return (
    <div
      className="ai-bubble"
      dangerouslySetInnerHTML={{ __html: renderMarkdownLite(text) }}
    />
  );
}

export default function ChatPanel() {
  // NOTE: session id + greeting are created client-side in useEffect so
  // server and client render identical HTML (avoids hydration mismatch).
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [triage, setTriage] = useState<ChatResponse["triage_result"]>(null);
  const [symptoms, setSymptoms] = useState<unknown>([]);
  const [icd, setIcd] = useState<unknown>([]);
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [locLabel, setLocLabel] = useState("Detecting…");
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [toast, setToast] = useState("");
  const [referralUrl, setReferralUrl] = useState("");
  /** Set while an ambulance offer is pending (YES/NO shown). */
  const [offer, setOffer] = useState<{
    condition: string;
    level: number;
    /** True when the engine opened a confirmation stage (its state machine
     *  needs a real answer; a forced offer does not). */
    viaEngine: boolean;
  } | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, busy]);

  useEffect(() => {
    setSessionId(createSessionId());
    setMessages([{ id: "greet", who: "bot", text: GREETING, time: nowTime() }]);
    // Shared resolve: the map and dispatch console read the same fix.
    detectLocationOnce().then((l) => {
      setLat(l.lat);
      setLng(l.lng);
      setLocLabel(l.label);
    });
  }, []);

  const showToast = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 3200);
  }, []);

  const push = useCallback(
    (who: "bot" | "user", text: string, emergency = false) => {
      setMessages((m) => [
        ...m,
        {
          id: `${Date.now()}-${Math.random()}`,
          who,
          text,
          emergency,
          time: nowTime(),
        },
      ]);
    },
    [],
  );

  const runChat = useCallback(
    async (
      text: string,
      opts?: {
        /** Force the emergency UI when the engine is unreachable. */
        emergencyFallback?: string;
        /** Offer the dispatch YES/NO regardless of what the engine said. */
        forceOffer?: boolean;
      },
    ) => {
      const clean = text.trim();
      if (!clean || busy) return;
      const sid = sessionId || createSessionId();
      if (!sessionId) setSessionId(sid);
      push("user", clean);
      setBusy(true);
      try {
        const { response, offline: isOffline } = await sendChatMessage(
          sid,
          clean,
          lat,
          lng,
        );
        setOffline(isOffline);
        if (response.triage_result) setTriage(response.triage_result);
        const sa = response.symptom_analysis as
          | { detected_symptoms?: unknown }
          | null
          | undefined;
        if (sa?.detected_symptoms) setSymptoms(sa.detected_symptoms);
        if (response.icd_matches) setIcd(response.icd_matches);

        // Engine unreachable during an emergency → keep the local emergency
        // script and still offer a real dispatch (the dispatch engine is
        // in-process, it does not depend on the Python backend).
        if (isOffline && opts?.emergencyFallback) {
          setTriage({
            triage_level: 1,
            confidence_score: 0.99,
            recommended_action: "Call 108 / describe symptoms now",
          });
          push("bot", opts.emergencyFallback, true);
          setOffer({ condition: clean, level: 1, viaEngine: false });
          return;
        }

        const isEmg = Boolean(
          response.requires_ambulance_confirmation ||
          (response.triage_result?.triage_level ?? 5) <= 2,
        );
        push("bot", response.message, isEmg);
        // The engine is offering an ambulance → expose real YES/NO actions
        // (the plain composer cannot dispatch anything by itself).
        // Also offer on any emergency-level triage (level ≤2): the YES action
        // raises the real in-process simulation at the user's location, which
        // does not depend on the backend's own (separate) fleet.
        const engineConfirms = response.requires_ambulance_confirmation === true;
        if (
          engineConfirms ||
          response.ambulance_available === true ||
          isEmg ||
          looksLikeEmergency(clean) ||
          opts?.forceOffer
        ) {
          setOffer({
            condition: clean,
            level: response.triage_result?.triage_level ?? 1,
            viaEngine: engineConfirms,
          });
        } else {
          setOffer(null);
        }
        if (response.open_map && !isOffline) {
          const { facilities: facs } = await fetchNearbyFacilities(
            lat,
            lng,
            10,
            response.triage_result?.triage_level ?? 5,
          );
          setFacilities(facs.slice(0, 6));
        }
      } catch {
        push("bot", "⚠️ Something went wrong. Please try again.");
      } finally {
        setBusy(false);
      }
    },
    [busy, lat, lng, push, sessionId],
  );

  /**
   * YES → raise a real incident at the user's detected coordinates, then take
   * them to the live simulation. Falls back to the engine's own (text-only)
   * dispatch when this origin has no dispatch route — e.g. hospital_terminal.
   */
  const onConfirmDispatch = useCallback(async () => {
    if (!offer || dispatching) return;
    const { condition, level, viaEngine } = offer;
    setOffer(null);
    push("user", "YES — dispatch the ambulance now");
    setDispatching(true);
    try {
      const res = await raiseIncident({
        lat,
        lng,
        severity: severityForLevel(level),
        condition: condition.slice(0, 120),
        place: areaFromLabel(locLabel),
      });
      if (res.ok && res.incident) {
        push(
          "bot",
          `🚑 **Ambulance dispatched** · \`${res.incident.id}\`\n\nNearest unit assigned at your location (${lat.toFixed(5)}, ${lng.toFixed(5)}). Route is being calculated with live road data.\n\nOpening the live simulation…`,
          true,
        );
        window.location.href = `/dispatch?incident=${encodeURIComponent(res.incident.id)}`;
        return;
      }
      // No dispatch route on this origin → let the engine answer in text.
      push(
        "bot",
        `${res.message} — replying to the engine instead. In an emergency call **108**.`,
        true,
      );
      if (viaEngine) await runChat("yes");    } catch {
      push("bot", "⚠️ Dispatch failed. Please call **108** immediately.");
    } finally {
      setDispatching(false);
    }
  }, [dispatching, lat, lng, locLabel, offer, push, runChat]);

  /** NO → clear the offer; answer the engine only if it opened a stage. */
  const onDeclineDispatch = useCallback(() => {
    if (!offer) return;
    const viaEngine = offer.viaEngine;
    setOffer(null);
    if (viaEngine) void runChat("no");
    else push("bot", "Understood — no ambulance dispatched. Call **108** any time.");
  }, [offer, push, runChat]);

  const onSend = () => {
    if (!input.trim()) return;
    const v = input;
    setInput("");
    void runChat(v);
  };

  const onEmergency = () => {
    // Send it for real: keyword + triage run server-side and come back as an
    // ambulance offer (or the offline fallback script if the engine is down).
    void runChat("I need emergency help! I may be having an emergency.", {
      emergencyFallback: EMERGENCY_TEXT,
      forceOffer: true,
    });
  };

  const onNewSession = () => {
    const sid = createSessionId();
    setSessionId(sid);
    setTriage(null);
    setFacilities([]);
    setReferralUrl("");
    setMessages([
      {
        id: `greet-${Date.now()}`,
        who: "bot",
        text: GREETING,
        time: nowTime(),
      },
    ]);
  };

  const onSelectFacility = async (fac: FacilityItem) => {
    const level = triage?.triage_level ?? 4;
    showToast(`Selected ${fac.name}`);
    push(
      "bot",
      `**${fac.name}** selected (${fac.type})\n\nDistance: ${fac.dist ?? "?"} km · Wait: ~${fac.wait ?? "?"} min\nContact: ${fac.phone || "N/A"}\n\nSending intake request to hospital system…`,
    );
    try {
      const res = (await selectFacility({
        session_id: sessionId,
        facility: fac,
        triage_level: level,
        triage_data: triage ?? undefined,
        symptoms,
        icd_matches: icd,
      })) as {
        reference_id?: string;
        status?: string;
        estimated_wait?: number;
        confirmation_url?: string;
      };
      push(
        "bot",
        `**Request confirmed**\n\nReference: **${res.reference_id ?? "N/A"}**\nStatus: ${res.status ?? "submitted"}\nEst. wait: ${res.estimated_wait ?? 5} min\n${res.confirmation_url ? `Confirmation: ${res.confirmation_url}` : ""}`,
      );
    } catch {
      push(
        "bot",
        `⚠️ Facility notified (offline mode). Please call ${fac.phone || "108"} for confirmation.`,
      );
    }
  };

  const onReferral = async () => {
    try {
      const res = await generateReferral(
        sessionId,
        triage?.triage_level ?? 5,
        null,
      );
      if (res.hospital_url) {
        setReferralUrl(res.hospital_url);
        window.open(res.hospital_url, "_blank", "noopener,noreferrer");
      } else {
        showToast("Referral token created (no hospital_url returned)");
      }
    } catch {
      showToast(
        "Unable to generate referral token — is the AI engine running?",
      );
    }
  };

  return (
    <div>
      <div className="ai-hdr">
        <h1>AI Triage Chat</h1>
        <p>
          Location: {locLabel}{" "}
          {offline && (
            <span style={{ color: "#fbbf24" }}>(backend offline)</span>
          )}
        </p>
      </div>

      <div className="ai-row" style={{ marginBottom: 12 }}>
        <button className="ai-btn ai-btn-ghost" onClick={onNewSession}>
          ＋ New Session
        </button>
        <button className="ai-btn ai-btn-danger" onClick={onEmergency}>
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Siren size={16} aria-hidden="true" />
            Emergency — 108
          </span>
        </button>
        <button className="ai-btn ai-btn-ghost" onClick={onReferral}>
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Laptop size={16} aria-hidden="true" />
            Open Hospital Terminal (referral)
          </span>
        </button>
        {referralUrl && (
          <span className="ai-kv">
            Referral: <code>{referralUrl}</code>
          </span>
        )}
      </div>

      <div className="ai-panel">
        {triage?.triage_level === 1 && (
          <div className="ai-emg-banner" role="alert">
            <Siren size={18} aria-hidden="true" />
            <span>Emergency triage — call now.</span>
            <a className="ai-emg-call" href="tel:108">
              Call 108
            </a>
          </div>
        )}
        <div
          ref={chatRef}
          className="ai-chat"
          aria-live="polite"
          aria-label="Chat messages"
        >
          {messages.map((m) => (
            <div key={m.id} className={`ai-msg ${m.who}`}>
              <div className="ai-avatar">
                {m.who === "user" ? (
                  <UserRound size={18} aria-hidden="true" />
                ) : (
                  <Stethoscope size={18} aria-hidden="true" />
                )}
              </div>
              <div>
                <div className={`ai-bubble ${m.emergency ? "emg" : ""}`}>
                  {m.emergency && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <Siren size={16} aria-hidden="true" />
                    </span>
                  )}
                  {m.who === "bot" && /selected|confirmed/i.test(m.text) && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <CircleCheck size={16} aria-hidden="true" />
                    </span>
                  )}
                  <Bubble text={m.text} />
                </div>
                <div className="ai-time">{m.time}</div>
              </div>
            </div>
          ))}
          {busy && (
            <div className="ai-msg">
              <div className="ai-avatar">
                <Stethoscope size={18} aria-hidden="true" />
              </div>
              <div className="ai-bubble ai-typing">
                <span>AI is typing…</span>
                <span className="ai-typing-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            </div>
          )}
        </div>

        {offer && (
          <div className="ai-row" style={{ margin: "10px 0 4px" }} role="group" aria-label="Ambulance confirmation">
            <button
              className="ai-btn ai-btn-danger"
              disabled={busy || dispatching}
              onClick={() => void onConfirmDispatch()}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Siren size={16} aria-hidden="true" />
                {dispatching ? "Dispatching…" : "YES — dispatch ambulance"}
              </span>
            </button>
            <button
              className="ai-btn ai-btn-ghost"
              disabled={busy || dispatching}
              onClick={onDeclineDispatch}
            >
              NO, I'm okay
            </button>
            <span className="ai-kv">
              Uses your current location ({lat.toFixed(4)}, {lng.toFixed(4)})
            </span>
          </div>
        )}

        <div className="ai-quick">
          {QUICK_PROMPTS.map((q, i) => {
            const PromptIcon = PROMPT_ICONS[i % PROMPT_ICONS.length];
            return (
              <button
                key={q.label}
                className="ai-btn ai-btn-ghost"
                disabled={busy}
                onClick={() => void runChat(q.text)}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <PromptIcon size={16} aria-hidden="true" />
                  {q.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="ai-row ai-composer">
          <input
            className="ai-input ai-chat-input"
            aria-label="Describe your symptoms"
            placeholder="Describe your symptoms… e.g. 'crushing chest pain for 2 hours'"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
          />
          <button
            className="ai-btn ai-chat-send"
            aria-label="Send message"
            disabled={busy || !input.trim()}
            onClick={onSend}
          >
            ➤ Send
          </button>
        </div>
        <p className="ai-disclaimer">
          AI triage guidance only — call 108 in an emergency.
        </p>
      </div>

      {triage && (
        <div
          className={`ai-panel ai-result ${triage.triage_level === 1 ? "emg" : ""}`}
        >
          <h3>Your triage result</h3>
          <div className="ai-result-row">
            <span className="ai-result-label">Severity:</span>
            <span className="ai-result-val">
              {triageSeverityLabel(triage.triage_level)}
            </span>
          </div>
          {triage.recommended_action && (
            <div className="ai-result-row">
              <span className="ai-result-label">What to do now:</span>
              <span className="ai-result-val">{triage.recommended_action}</span>
            </div>
          )}
          <div className="ai-result-row">
            <span className="ai-result-label">Nearest facility:</span>
            <span className="ai-result-val">
              {facilities.length > 0
                ? `${facilities[0].name} · ${facilities[0].dist ?? "?"} km · ~${facilities[0].wait ?? "?"} min`
                : "Finding nearby facilities…"}
            </span>
          </div>
        </div>
      )}

      {facilities.length > 0 && (
        <div className="ai-panel">
          <h3>Suggested nearby facilities</h3>
          <p className="ai-muted">
            Live results from the AI engine. Full view: /map
          </p>
          {facilities.map((f) => (
            <div key={f.id} className="ai-fac">
              <div
                className="ai-row"
                style={{ justifyContent: "space-between" }}
              >
                <strong
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  {f.type === "hospital" ? (
                    <AppIcon name="hospital" size={18} tile={32} />
                  ) : f.type === "clinic" ? (
                    <AppIcon name="clinic" size={18} tile={32} />
                  ) : (
                    ""
                  )}{" "}
                  {f.name}
                </strong>
                <span className="ai-kv">
                  {f.dist ?? "?"} km · ~{f.wait ?? "?"} min · ⭐{" "}
                  {f.rating ?? "—"}
                </span>
              </div>
              <div className="ai-kv">
                {f.address} · {f.phone}
              </div>
              <div className="ai-row" style={{ marginTop: 8 }}>
                <div className="ai-fac-actions">
                  {f.lat !== 0 && (
                    <a
                      className="ai-btn"
                      href={`https://www.openstreetmap.org/?mlat=${f.lat}&mlon=${f.lng}#map=16/${f.lat}/${f.lng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Directions
                    </a>
                  )}
                  {f.phone && (
                    <a
                      className="ai-btn ai-btn-ghost"
                      href={`tel:${f.phone.replace(/\s/g, "")}`}
                    >
                      Call
                    </a>
                  )}
                  <button
                    className="ai-btn ai-btn-ghost"
                    onClick={() => void onSelectFacility(f)}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <CircleCheck size={16} aria-hidden="true" />
                      Select this facility
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && (
        <div className="ai-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
