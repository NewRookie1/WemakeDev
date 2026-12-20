"use client";

import { Circle, CircleMarker, Popup } from "react-leaflet";

export default function UserLocationMarker({
  lat,
  lon,
  accuracyM,
}: {
  lat: number;
  lon: number;
  accuracyM?: number | null;
}) {
  return (
    <>
      {typeof accuracyM === "number" && (
        <Circle
          center={[lat, lon]}
          radius={Math.min(accuracyM, 500)}
          pathOptions={{ color: "#2563eb", weight: 1, fillOpacity: 0.12 }}
        />
      )}
      <CircleMarker
        center={[lat, lon]}
        radius={9}
        pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
      >
        <Popup>You are here</Popup>
      </CircleMarker>
    </>
  );
}
