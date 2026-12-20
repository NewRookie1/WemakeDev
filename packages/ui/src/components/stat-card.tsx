import type { ReactNode } from "react";

/* Stat card rendered with the existing .mc-stat system (same markup as the
   terminal `Stat` primitive). */

export function StatCard({
  label,
  value,
  color,
  icon,
}: {
  label: ReactNode;
  value: ReactNode;
  color?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="mc-stat" style={color ? { borderLeftColor: color } : undefined}>
      <div>
        <p className="mc-stat-label">{label}</p>
        <p className="mc-stat-value" style={color ? { color } : undefined}>
          {value}
        </p>
      </div>
      {icon && <div className="mc-stat-ico">{icon}</div>}
    </div>
  );
}

/* Back-compat alias for the terminal `Stat` component. */
export const Stat = StatCard;
