"use client";

import dynamic from "next/dynamic";
import { TableSkeleton } from "@/components/page-skeleton";

const AppointmentCalendar = dynamic(() => import("./appointment-calendar"), {
  ssr: false,
  loading: () => <TableSkeleton rows={4} />,
});

// Phase C: calendar loads client-only so scheduler routes stay lean.
// Props pass through unchanged — behavior identical.
export default function AppointmentCalendarLazy(props: {
  title?: string;
  fetchUrl?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return <AppointmentCalendar {...props} />;
}
