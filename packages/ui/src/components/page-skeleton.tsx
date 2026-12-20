import { Skeleton } from "./skeleton";

/* Theme-matched loading skeletons for the MediCare+ (.mc-*) design system:
   white cards on #eef2f7 with slate shimmer blocks. Server-component safe.
   Canonical copy merged from the 6 per-app versions (ai-chat extras kept). */

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="mc-card" aria-hidden="true">
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Skeleton style={{ height: 14, flex: 2 }} />
            <Skeleton style={{ height: 14, flex: 3 }} />
            <Skeleton style={{ height: 22, width: 90, borderRadius: 999 }} />
            <Skeleton style={{ height: 36, width: 110, borderRadius: 9 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mc-grid-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mc-stat">
          <div style={{ flex: 1 }}>
            <Skeleton style={{ height: 13, width: "55%" }} />
            <Skeleton style={{ height: 30, width: "40%", marginTop: 10 }} />
          </div>
          <Skeleton style={{ height: 40, width: 40, borderRadius: 12 }} />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({
  stats = true,
  rows = 6,
  statCount = 4,
}: {
  stats?: boolean;
  rows?: number;
  statCount?: number;
}) {
  return (
    <div className="mc-page mc-stack" role="status" aria-label="Loading">
      <div className="mc-page-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <Skeleton style={{ height: 28, width: "38%", maxWidth: 320 }} />
          <Skeleton style={{ height: 15, width: "58%", maxWidth: 460, marginTop: 10 }} />
        </div>
        <div className="mc-actions">
          <Skeleton style={{ height: 44, width: 130, borderRadius: 9 }} />
          <Skeleton style={{ height: 44, width: 150, borderRadius: 9 }} />
        </div>
      </div>
      {stats && <StatSkeleton count={statCount} />}
      <TableSkeleton rows={rows} />
    </div>
  );
}

export function AiPageSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Loading">
      <div className="ai-hdr">
        <Skeleton style={{ height: 26, width: 260, maxWidth: "80%" }} />
        <Skeleton style={{ height: 15, width: 380, maxWidth: "100%", marginTop: 10 }} />
      </div>
      <div className="ai-grid">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="ai-card" aria-hidden="true">
            <Skeleton style={{ height: 18, width: "60%" }} />
            <Skeleton style={{ height: 13, width: "90%", marginTop: 10 }} />
            <Skeleton style={{ height: 13, width: "75%", marginTop: 6 }} />
            <Skeleton style={{ height: 34, width: 120, borderRadius: 10, marginTop: 14 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiChatSkeleton() {
  return (
    <div role="status" aria-label="Loading chat">
      <div className="ai-panel" aria-hidden="true">
        <Skeleton style={{ height: 18, width: "45%" }} />
        <Skeleton style={{ height: 13, width: "70%", marginTop: 10 }} />
      </div>
      <div className="ai-chat" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="ai-msg" style={{ maxWidth: "100%" }}>
            <Skeleton style={{ height: 32, width: 32, borderRadius: 10, flexShrink: 0 }} />
            <Skeleton style={{ height: 64, flex: 1, borderRadius: 14 }} />
          </div>
        ))}
      </div>
      <Skeleton style={{ height: 44, width: "100%", borderRadius: 10, marginTop: 12 }} />
    </div>
  );
}
