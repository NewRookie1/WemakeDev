"use client";

import { LocateFixed, MapPinOff, RefreshCw } from "lucide-react";

export type LocStatus =
  | { state: "idle" }
  | { state: "detecting" }
  | { state: "ready" }
  | { state: "denied" }
  | { state: "error"; message: string };

export default function LocationStatus({
  loc,
  onRetry,
}: {
  loc: LocStatus;
  onRetry: () => void;
}) {
  if (loc.state === "detecting" || loc.state === "idle") {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-blue-50 border border-blue-200 p-4">
        <LocateFixed className="h-5 w-5 animate-pulse text-blue-600" />
        <p className="text-sm font-medium text-blue-900">Detecting your location...</p>
      </div>
    );
  }

  if (loc.state === "denied" || loc.state === "error") {
    return (
      <div className="rounded-xl bg-red-50 border border-red-200 p-4">
        <div className="flex items-center gap-2">
          <MapPinOff className="h-5 w-5 text-red-600" />
          <p className="text-sm font-semibold text-red-900">
            {loc.state === "denied"
              ? "Location permission denied. Please enable location access to find nearby healthcare."
              : loc.message}
          </p>
        </div>
        <p className="mt-1 text-xs text-red-700">
          Tap the lock/tune icon in your browser address bar → Location → Allow, then retry.
        </p>
        <button
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" /> Enable Location
        </button>
      </div>
    );
  }

  return null;
}
