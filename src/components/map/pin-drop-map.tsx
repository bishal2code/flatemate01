"use client";

import dynamic from "next/dynamic";
import type { PinDropMapProps } from "@/components/map/pin-drop-map-impl";

const PinDropMapImpl = dynamic(
  () =>
    import("@/components/map/pin-drop-map-impl").then(
      (module) => module.PinDropMapImpl
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-64 place-items-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
        Loading map…
      </div>
    ),
  }
);

export function PinDropMap(props: PinDropMapProps) {
  return <PinDropMapImpl {...props} />;
}
