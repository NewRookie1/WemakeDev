"use client";

// EventLog — the server's typed event stream, newest first.

import { Clock } from "lucide-react";
import { fmtTime, type LogEvent } from "./types";

export interface EventLogProps {
  logs: LogEvent[];
}

export default function EventLog({ logs }: EventLogProps) {
  return (
    <div className="ai-panel" style={{ marginTop: 14 }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 6, margin: "0 0 10px" }}>
        <Clock size={18} aria-hidden="true" />
        Event log
      </h3>

      {logs.length === 0 ? (
        <p className="ai-muted">No events yet — they stream in live.</p>
      ) : (
        <ul className="d-log">
          {logs
            .slice()
            .reverse()
            .map((e, n) => (
              <li key={`${e.ts}-${n}`}>
                <span className="d-log-time">{fmtTime(e.ts)}</span>
                <span className={`d-log-type log-${e.type}`}>{e.type}</span>
                <span>{e.message}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
