"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { ArrowUpRight } from "lucide-react";
import { ListingVisual } from "@/components/listing-visual";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "cn";
import { POKHARA_CENTER } from "@/lib/constants";
import { formatNpr, listingTypeLabel } from "@/lib/format";
import type { ListingWithOwner } from "@/lib/types";

export type ListingMapProps = {
  listings: ListingWithOwner[];
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  className?: string;
  center?: [number, number];
  zoom?: number;
  showPreview?: boolean;
};

function pinIcon(active: boolean, booked: boolean) {
  const fill = booked ? "#64748b" : "#0f766e";
  const stroke = active ? "#0f172a" : "#ffffff";
  const width = active ? 40 : 32;
  const height = active ? 48 : 40;

  return L.divIcon({
    className: "",
    html: `<svg width="${width}" height="${height}" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 2C10.6 2 3 9.6 3 19c0 12 17 27 17 27s17-15 17-27C37 9.6 29.4 2 20 2Z" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.5 : 2}"/><circle cx="20" cy="19" r="6" fill="#ffffff"/></svg>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -height + 6],
  });
}

function MapFocus({
  listing,
  single,
}: {
  listing: ListingWithOwner | null;
  single: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
  }, [map]);

  useEffect(() => {
    if (!listing || listing.latitude == null || listing.longitude == null) return;
    map.flyTo(
      [listing.latitude, listing.longitude],
      single ? 15 : Math.max(map.getZoom(), 14),
      { duration: 0.6 }
    );
  }, [listing, map, single]);

  return null;
}

let nextMapId = 0;

export function LeafletMap({
  listings,
  activeId,
  onActiveChange,
  className,
  center,
  zoom,
  showPreview = true,
}: ListingMapProps) {
  const mappable = listings.filter(
    (listing) => listing.latitude != null && listing.longitude != null
  );
  const [active, setActive] = useState<string | null>(activeId ?? null);
  const [mapKey, setMapKey] = useState<number | null>(null);

  useEffect(() => {
    setMapKey(++nextMapId);
    return () => setMapKey(null);
  }, []);

  useEffect(() => {
    if (activeId !== undefined) setActive(activeId);
  }, [activeId]);

  const activeListing = mappable.find((listing) => listing.id === active) ?? null;
  const initialCenter: [number, number] =
    center ??
    (mappable.length === 1
      ? [mappable[0].latitude!, mappable[0].longitude!]
      : [POKHARA_CENTER.lat, POKHARA_CENTER.lng]);
  const initialZoom = zoom ?? (mappable.length === 1 ? 15 : 13);

  function activate(id: string | null) {
    setActive(id);
    onActiveChange?.(id);
  }

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-slate-200/90", className)}>
      {mapKey !== null ? (
        <MapContainer
          key={mapKey}
          center={initialCenter}
          zoom={initialZoom}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapFocus listing={activeListing} single={mappable.length === 1} />
        {mappable.map((listing) => {
          const isActive = listing.id === active;
          return (
            <Marker
              key={listing.id}
              position={[listing.latitude!, listing.longitude!]}
              icon={pinIcon(isActive, listing.is_booked)}
              zIndexOffset={isActive ? 1000 : 0}
              eventHandlers={{
                mouseover: () => activate(listing.id),
                click: () => activate(listing.id),
              }}
            >
              <Popup>
                <div className="min-w-40">
                  <p className="font-medium text-slate-900">{listing.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {listing.location} · {listingTypeLabel(listing.listing_type)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-700">
                    {formatNpr(listing.price_npr)}/mo
                  </p>
                  <Link
                    href={`/listings/${listing.id}`}
                    className="mt-1.5 inline-block text-xs font-medium text-teal-700"
                  >
                    View details
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
        </MapContainer>
      ) : null}

      {showPreview && activeListing ? (
        <div className="absolute bottom-4 right-4 z-[1000] w-[min(20rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur-md">
          <ListingVisual
            title={activeListing.title}
            imageUrls={activeListing.image_urls}
            priceNpr={activeListing.price_npr}
            className="aspect-[16/9] rounded-none border-0 border-b border-slate-200/70"
          />
          <div className="p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="line-clamp-1 font-heading text-sm font-semibold text-slate-900">
                {activeListing.title}
              </p>
              <StatusBadge
                kind={activeListing.is_booked ? "booked" : "available"}
                className="px-1.5 py-0 text-[10px]"
              />
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {activeListing.location} · {listingTypeLabel(activeListing.listing_type)}
            </p>
            <Link
              href={`/listings/${activeListing.id}`}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
