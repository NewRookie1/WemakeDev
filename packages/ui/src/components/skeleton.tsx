import type { CSSProperties } from "react";

/* NOTE: props are typed structurally (not React.ComponentProps) on purpose:
   hospital_terminal keeps its own @types/react copy while this package
   resolves the hoisted root copy — React's nominal Ref type would otherwise
   make the {...props} spread unassignable there. Prop API is unchanged
   (<Skeleton style className>). */

function Skeleton({
  className = "",
  ...props
}: {
  className?: string;
  style?: CSSProperties;
  [key: string]: any;
}) {
  return (
    <div
      data-slot="skeleton"
      className={`animate-pulse rounded-md bg-[#e2e8f0] ${className}`}
      {...props}
    />
  );
}

export { Skeleton };
