"use client";

import { Ambulance, Building2, Cross, Droplets, Hospital, Pill, LayoutGrid } from "lucide-react";

export type TypeFilter = "all" | "hospital" | "clinic" | "pharmacy" | "blood";
export type SortMode = "nearest" | "eta";

const TYPE_BUTTONS: Array<{ key: TypeFilter; label: string; Icon: typeof Hospital }> = [
  { key: "all", label: "All", Icon: LayoutGrid },
  { key: "hospital", label: "Hospitals", Icon: Hospital },
  { key: "clinic", label: "Clinics", Icon: Cross },
  { key: "pharmacy", label: "Pharmacies", Icon: Pill },
  { key: "blood", label: "Blood Banks", Icon: Droplets },
];

export default function HealthcareFilters({
  type,
  setType,
  emergencyOnly,
  setEmergencyOnly,
  sort,
  setSort,
  ambulanceMode,
  setAmbulanceMode,
}: {
  type: TypeFilter;
  setType: (t: TypeFilter) => void;
  emergencyOnly: boolean;
  setEmergencyOnly: (v: boolean) => void;
  sort: SortMode;
  setSort: (s: SortMode) => void;
  ambulanceMode: boolean;
  setAmbulanceMode: (v: boolean) => void;
}) {
  const pill = (active: boolean) =>
    `ai-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
      active
        ? "bg-slate-900 text-white border-slate-900"
        : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
    }`;

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-white border border-slate-200 p-3">
      <div className="ai-filter-row" role="group" aria-label="Facility type filters">
        {TYPE_BUTTONS.map(({ key, label, Icon }) => (
          <button key={key} onClick={() => setType(key)} aria-pressed={type === key} className={pill(type === key)}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
          </button>
        ))}
        <button onClick={() => setEmergencyOnly(!emergencyOnly)} aria-pressed={emergencyOnly} className={pill(emergencyOnly)}>
          <Ambulance className="h-3.5 w-3.5" aria-hidden="true" /> Emergency
        </button>
      </div>

      <div className="ai-filter-row" role="group" aria-label="Sort options">
        <span className="text-xs font-semibold text-slate-500">Sort:</span>
        <button onClick={() => setSort("nearest")} aria-pressed={sort === "nearest"} className={pill(sort === "nearest")}>
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> Nearest
        </button>
        <button onClick={() => setSort("eta")} aria-pressed={sort === "eta"} className={pill(sort === "eta")} title="Ranked by calculated road ETA">
          ⏱ Fastest ETA
        </button>
        <button onClick={() => setAmbulanceMode(!ambulanceMode)} aria-pressed={ambulanceMode} className={pill(ambulanceMode)}>
          <Ambulance className="h-3.5 w-3.5" aria-hidden="true" /> Ambulance Mode
        </button>
      </div>
    </div>
  );
}
