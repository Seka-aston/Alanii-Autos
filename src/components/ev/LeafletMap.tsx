"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer, useMapEvents } from "react-leaflet";

export type MapStation = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  connectors: string[];
  speed: "AC" | "DC_FAST";
  powerKw: number | null;
  plugs: number;
  hours: string;
};

const KIGALI: [number, number] = [-1.9441, 30.0619];

function ClickToPin({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

/** OpenStreetMap via Leaflet. Loaded client-side only (see EvExplorer). */
export default function LeafletMap({
  stations = [],
  userPos,
  pin,
  onPick,
  directionsLabel,
  plugsLabel,
  className,
}: {
  stations?: MapStation[];
  userPos?: [number, number] | null;
  pin?: [number, number] | null;
  onPick?: (lat: number, lng: number) => void;
  directionsLabel?: string;
  plugsLabel?: string;
  className?: string;
}) {
  return (
    <MapContainer center={userPos ?? KIGALI} zoom={12} scrollWheelZoom={false} className={className}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {stations.map((s) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={11}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#0f5c4d", fillOpacity: 1 }}
        >
          <Popup>
            <strong>{s.name}</strong>
            <br />
            {s.address}
            <br />
            {s.connectors.join(" · ")} · {s.speed === "DC_FAST" ? "Fast DC" : "AC"}
            {s.powerKw ? ` ${s.powerKw} kW` : ""} · {s.plugs} {plugsLabel}
            <br />
            {s.hours}
            <br />
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`} target="_blank" rel="noopener">
              {directionsLabel} →
            </a>
          </Popup>
        </CircleMarker>
      ))}
      {userPos && <CircleMarker center={userPos} radius={8} pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }} />}
      {pin && <CircleMarker center={pin} radius={12} pathOptions={{ color: "#111", weight: 3, fillColor: "#f5b700", fillOpacity: 1 }} />}
      {onPick && <ClickToPin onPick={onPick} />}
    </MapContainer>
  );
}
