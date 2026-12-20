import type { ReactNode } from "react";

/* Card + page header rendered with the existing .mc-card / .mc-page-head
   system (same markup as the terminal `common.tsx` primitives). */

export function Card({
  children,
  title,
  sub,
  className,
}: {
  children: ReactNode;
  title?: string;
  sub?: string;
  className?: string;
}) {
  return (
    <section className={`mc-card${className ? ` ${className}` : ""}`}>
      {(title || sub) && (
        <div className="mc-card-head">
          {title && <h2>{title}</h2>}
          {sub && <p>{sub}</p>}
        </div>
      )}
      <div className="mc-card-pad">{children}</div>
    </section>
  );
}

export function PageHead({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mc-page-head">
      <div>
        <h1 className="mc-title">{title}</h1>
        {sub && <p className="mc-sub">{sub}</p>}
      </div>
      {actions && <div className="mc-actions">{actions}</div>}
    </div>
  );
}
