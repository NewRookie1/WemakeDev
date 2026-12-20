// @swasthara/ai-ui — shared AI chat / map / nearby UI (Phase A2 dedupe).
// Consumers: `import { ChatPanel } from "@swasthara/ai-ui"` + `import "@swasthara/ai-ui/ai.css"`.
// ChatPanel / MapPanel take no required props (self-contained). The only
// optional prop is MapPanel's `nearbyHref` (renders the "Try the new Nearby
// Healthcare →" link; apps/ai-chat passes "/nearby", hospital_terminal omits it).

export { default as ChatPanel } from "./components/ChatPanel";
export { default as MapPanel } from "./components/MapPanel";
export { default as NearbyHealthcare } from "./components/nearby/NearbyHealthcare";
export { default as HealthcareCard } from "./components/nearby/HealthcareCard";
export { default as HealthcareFilters, type TypeFilter, type SortMode } from "./components/nearby/HealthcareFilters";
export { default as HealthcareMap } from "./components/nearby/HealthcareMap";
export { default as LocationStatus, type LocStatus } from "./components/nearby/LocationStatus";
export { default as UserLocationMarker } from "./components/nearby/UserLocationMarker";
export { default as DispatchPanel } from "./components/dispatch/DispatchPanel";

export * from "./lib/distance";
export * from "./lib/healthcare";
export * from "./lib/osrm";
export * from "./lib/overpass";
