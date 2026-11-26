"use client";

import dynamic from "next/dynamic";
import type { ListingMapProps } from "@/components/map/leaflet-map";

const LeafletMap = dynamic(
  () => import("@/components/map/leaflet-map").then((module) => module.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-72 place-items-center rounded-2xl border border-slate-200/90 bg-slate-100 text-sm text-slate-500">
        Loading map…
      </div>
    ),
  }
);

export function ListingMap(props: ListingMapProps) {
  return <LeafletMap {...props} />;
}
