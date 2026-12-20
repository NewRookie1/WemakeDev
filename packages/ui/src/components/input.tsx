import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

/* Form fields rendered with the existing .mc-input / .mc-select /
   .mc-field / .mc-label system.
   (Unused `Label`/`Textarea` components were removed as dead code.) */

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mc-field">
      <span className="mc-label">{label}</span>
      {children}
    </label>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`mc-input${className ? ` ${className}` : ""}`} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`mc-select${className ? ` ${className}` : ""}`} {...props}>
      {children}
    </select>
  );
}
