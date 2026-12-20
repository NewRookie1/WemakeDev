// Leaflet div-icon factories for the dispatch map. Pure HTML strings — no
// react-dom roots, so markers stay cheap to recreate on every snapshot tick.

import L from "leaflet";
import { STATUS_META, SEV_META, type AmbStatus, type Severity } from "./types";

/** Ambulance unit — coloured disc with a white cross (colour = status). */
export function ambIcon(status: AmbStatus): L.DivIcon {
  const color = STATUS_META[status]?.color ?? "#64748b";
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 7px rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

/** SOS incident — teardrop pin with an exclamation mark (colour = severity,
 *  dark ring when it is the selected call). */
export function incIcon(severity: Severity, selected = false): L.DivIcon {
  const color = SEV_META[severity]?.color ?? "#dc2626";
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 7px rgba(15,23,42,.45);${selected ? "outline:3px solid #0f172a;outline-offset:2px;" : ""}display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="15" height="15" style="transform:rotate(45deg)"><path d="M12 7v6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17" r="1.6" fill="#fff"/></svg></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 26],
    popupAnchor: [0, -24],
  });
}

/** Receiving hospital — white disc with a red cross. */
export function hospIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="background:#fff;width:22px;height:22px;border-radius:50%;border:2px solid #dc2626;box-shadow:0 1px 5px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 5v14M5 12h14" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/></svg></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });
}
