"use client";

import type { ReactNode } from "react";

/* Sheet rendered with the existing .mc-modal system (veil + modal).
   The canonical radix-based Sheet lives in
   apps/hospital_terminal/components/ui/sheet.tsx and stays there on purpose:
   duplicating its radix/cva deps into the shared package would force every
   app to install them (see "no new heavy dependencies"). This module keeps
   the same export names so sheet UI can migrate to the shared .mc-* visuals
   without touching call sites. */

export function Sheet({
  open,
  onClose,
  children,
}: {
  open?: boolean;
  onClose?: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="mc-modal-veil" onClick={onClose}>
      <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function SheetContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="mc-modal-veil">
      <div className={`mc-modal${className ? ` ${className}` : ""}`}>{children}</div>
    </div>
  );
}

export function SheetHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mc-modal-head${className ? ` ${className}` : ""}`}>{children}</div>
  );
}

export function SheetFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function SheetTitle({ children }: { children: ReactNode }) {
  return <h2 style={{ margin: 0 }}>{children}</h2>;
}

export function SheetDescription({ children }: { children: ReactNode }) {
  return <p className="mc-sub">{children}</p>;
}

export function SheetTrigger({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="mc-btn mc-btn-outline">
      {children}
    </button>
  );
}

export function SheetClose({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="mc-btn mc-btn-gray">
      {children}
    </button>
  );
}
