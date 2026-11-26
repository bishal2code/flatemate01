"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { cn } from "cn";
import { POKHARA_CENTER } from "@/lib/constants";

export type PinDropMapProps = {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
  className?: string;
};

const pin = L.divIcon({
  className: "",
  html: '<svg width="40" height="48" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 2C10.6 2 3 9.6 3 19c0 12 17 27 17 27s17-15 17-27C37 9.6 29.4 2 20 2Z" fill="#0f766e" stroke="#0f172a" stroke-width="2.5"/><circle cx="20" cy="19" r="6" fill="#ffffff"/></svg>',
  iconSize: [40, 48],
  iconAnchor: [20, 48],
});

function ClickHandler({
  onChange,
}: {
  onChange: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onChange(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

let nextPinMapId = 0;

export function PinDropMapImpl({
  latitude,
  longitude,
  onChange,
  className,
}: PinDropMapProps) {
  const [mapKey, setMapKey] = useState<number | null>(null);

  useEffect(() => {
    setMapKey(++nextPinMapId);
    return () => setMapKey(null);
  }, []);

  const position: [number, number] | null =
    latitude != null && longitude != null ? [latitude, longitude] : null;

  return (
    <div
      className={cn(
        "relative h-64 overflow-hidden rounded-xl border border-slate-200 bg-slate-100",
        className
      )}
    >
      {mapKey !== null ? (
        <MapContainer
          key={mapKey}
          center={position ?? [POKHARA_CENTER.lat, POKHARA_CENTER.lng]}
          zoom={13}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={onChange} />
          {position ? (
            <Marker
              position={position}
              icon={pin}
              draggable
              eventHandlers={{
                dragend(event) {
                  const next = event.target.getLatLng();
                  onChange(next.lat, next.lng);
                },
              }}
            />
          ) : null}
        </MapContainer>
      ) : null}
      <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-lg border border-slate-200/80 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-sm">
        Click the map to drop a pin
      </div>
    </div>
  );
}
