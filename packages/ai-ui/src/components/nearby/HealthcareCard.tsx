"use client";

import { Clock, Hospital, Cross, Droplets, Navigation, Phone, Pill, Route } from "lucide-react";
import { formatKm } from "../../lib/distance";
import { TYPE_META, type HealthcareResult } from "../../lib/healthcare";

const TYPE_ICON = { hospital: Hospital, clinic: Cross, pharmacy: Pill, blood: Droplets } as const;

export default function HealthcareCard({
  facility,
  userLat,
  userLon,
  expanded,
  onToggleDetails,
  onRoute,
  routing,
}: {
  facility: HealthcareResult;
  userLat: number;
  userLon: number;
  expanded: boolean;
  onToggleDetails: () => void;
  onRoute: () => void;
  routing: boolean;
}) {
  const meta = TYPE_META[facility.type];
  const Icon = TYPE_ICON[facility.type];
  const mapsUrl = `https://www.openstreetmap.org/directions?from=${userLat},${userLon}&to=${facility.latitude},${facility.longitude}`;

  return (
    <article className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ background: meta.bg, color: meta.color }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold text-slate-900">{facility.name}</h3>
          <p className="text-xs font-medium text-slate-500">{meta.label}</p>
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
        <span>{formatKm(facility.distanceKm)} away</span>
        {facility.roadKm !== null && facility.roadKm !== undefined && (
          <span>{formatKm(facility.roadKm)} road</span>
        )}
        {facility.etaMin !== null && facility.etaMin !== undefined && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> ~{Math.max(1, Math.round(facility.etaMin))} min drive
          </span>
        )}
        {facility.emergency === true && (
          <span className="font-semibold text-red-700">Emergency available</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Directions to ${facility.name}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" /> Directions
        </a>
        {facility.phone && (
          <a
            href={`tel:${facility.phone.replace(/\s/g, "")}`}
            aria-label={`Call ${facility.name}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" /> Call
          </a>
        )}
        <button
          onClick={onRoute}
          disabled={routing}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <Route className="h-3.5 w-3.5" aria-hidden="true" /> {routing ? "Routing..." : "Route"}
        </button>
        <button
          onClick={onToggleDetails}
          aria-expanded={expanded}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-500"
        >
          {expanded ? "Hide" : "Details"}
        </button>
      </div>

      {expanded && (
        <dl className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-600">
          {facility.address && <div><dt className="font-semibold">Address</dt><dd>{facility.address}</dd></div>}
          {facility.openingHours && <div><dt className="font-semibold">Hours</dt><dd>{facility.openingHours}</dd></div>}
          {facility.website && (
            <div><dt className="font-semibold">Website</dt><dd><a className="text-blue-600 underline" href={facility.website} target="_blank" rel="noreferrer">{facility.website}</a></dd></div>
          )}
          <div><dt className="font-semibold">Coordinates</dt><dd>{facility.latitude.toFixed(5)}, {facility.longitude.toFixed(5)}</dd></div>
        </dl>
      )}
    </article>
  );
}
