"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const LABELS: Record<string, string> = {
  chat: "AI Triage Chat",
  map: "Healthcare Map",
  nearby: "Healthcare Map",
  dispatch: "Ambulance Dispatch",
};

/** Breadcrumb navbar: Home / Section / Page, every ancestor a link. */
export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-3 flex items-center gap-1 text-sm"
    >
      <Link
        href="/"
        className="flex items-center gap-1 rounded-md px-1.5 py-1 font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <Home className="h-3.5 w-3.5" /> Home
      </Link>
      {segments.map((seg, i) => {
        const href = "/" + segments.slice(0, i + 1).join("/");
        const last = i === segments.length - 1;
        const label = LABELS[seg] ?? seg.replace(/-/g, " ");
        return (
          <span key={href} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            {last ? (
              <span
                aria-current="page"
                className="px-1.5 py-1 font-bold text-slate-900"
              >
                {label}
              </span>
            ) : (
              <Link
                href={href}
                className="rounded-md px-1.5 py-1 font-medium capitalize text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
