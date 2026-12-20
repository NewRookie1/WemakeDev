/* Badges rendered with the existing .mc-badge system.
   (Generic `Badge`/`BadgeVariant` were removed as dead code — zero usages;
   PriorityBadge/StatusBadge below are the live API.) */

export const PRIORITY_META: Record<number, { label: string; short: string; badge: string }> = {
  1: { label: "Critical", short: "L1", badge: "mc-badge mc-badge-l1" },
  2: { label: "High", short: "L2", badge: "mc-badge mc-badge-l2" },
  3: { label: "Medium", short: "L3", badge: "mc-badge mc-badge-l3" },
  4: { label: "Low", short: "L4", badge: "mc-badge mc-badge-l4" },
};

export function priorityMeta(p: number) {
  return PRIORITY_META[p] ?? PRIORITY_META[4];
}

export function PriorityBadge({ level, showLabel }: { level: number; showLabel?: boolean }) {
  const m = priorityMeta(level);
  return (
    <span className={m.badge}>
      {m.short}
      {showLabel ? ` · ${m.label}` : ""}
    </span>
  );
}

export function StatusBadge({
  ok,
  okText,
  noText,
}: {
  ok: boolean;
  okText: string;
  noText: string;
}) {
  return (
    <span className={`mc-badge ${ok ? "mc-badge-green" : "mc-badge-amber"}`}>
      {ok ? okText : noText}
    </span>
  );
}
