export interface UserCoords {
  latitude: number;
  longitude: number;
}

export type HealthcareType = "hospital" | "clinic" | "pharmacy" | "blood";

export interface HealthcareResult {
  id: string;
  name: string;
  type: HealthcareType;
  latitude: number;
  longitude: number;
  distanceKm: number;
  phone: string | null;
  website: string | null;
  openingHours: string | null;
  emergency: boolean | null;
  address: string | null;
  /** Road distance/ETA from OSRM — present only when routing succeeded. */
  roadKm?: number | null;
  etaMin?: number | null;
}

export interface NearbyResponse {
  success: boolean;
  userLocation: UserCoords;
  radius: number;
  results: HealthcareResult[];
  /** True when the server widened the search footprint by itself before
   * finding these results (or before giving up with zero). */
  widened?: boolean;
  /** True when Overpass was unreachable and these are the last saved results. */
  stale?: boolean;
  /** When the served (stale) snapshot was fetched — ISO timestamp. */
  staleAt?: string;
  message?: string;
}

export const TYPE_META: Record<HealthcareType, { label: string; color: string; bg: string }> = {
  hospital: { label: "Hospital", color: "#dc2626", bg: "#fee2e2" },
  clinic: { label: "Clinic", color: "#2563eb", bg: "#dbeafe" },
  pharmacy: { label: "Pharmacy", color: "#16a34a", bg: "#dcfce7" },
  blood: { label: "Blood Bank", color: "#991b1b", bg: "#fecaca" },
};
