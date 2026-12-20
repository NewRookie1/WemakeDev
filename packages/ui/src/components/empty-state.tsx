import type { ReactNode } from "react";

/* Empty state rendered with the existing .mc-empty system. Accepts both the
   terminal `Empty` prop names (icon/text/hint) and title/description aliases. */

export function EmptyState({
  icon,
  title,
  text,
  description,
  hint,
  children,
}: {
  icon?: ReactNode;
  title?: ReactNode;
  text?: ReactNode;
  description?: ReactNode;
  hint?: ReactNode;
  children?: ReactNode;
}) {
  const body = text ?? title;
  const sub = description ?? hint;
  return (
    <div className="mc-empty">
      {icon ? <span className="mc-empty-ico">{icon}</span> : null}
      {body}
      {children}
      {sub ? <p style={{ fontSize: "0.9rem", marginTop: 6 }}>{sub}</p> : null}
    </div>
  );
}

/* Back-compat alias for the terminal `Empty` component. */
export const Empty = EmptyState;
