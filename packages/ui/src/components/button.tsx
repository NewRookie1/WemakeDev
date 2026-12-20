import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";

/* Button rendered with the existing .mc-btn system. Accepts both `color`
   (terminal Btn) and `variant` prop names. */

export type ButtonColor =
  | "primary"
  | "green"
  | "red"
  | "amber"
  | "gray"
  | "outline"
  | "cyan";

export function Button({
  href,
  onClick,
  color,
  variant,
  children,
  type,
  disabled,
  block,
  className,
}: {
  href?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  color?: ButtonColor;
  variant?: ButtonColor;
  children: ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  block?: boolean;
  className?: string;
}) {
  const c = variant ?? color ?? "primary";
  const cls = `mc-btn mc-btn-${c}${block ? " mc-btn-block" : ""}${className ? ` ${className}` : ""}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={disabled}
      className={cls}
    >
      {children}
    </button>
  );
}

/* Back-compat alias for the terminal `Btn` component. */
export const Btn = Button;
