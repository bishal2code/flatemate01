"use client";

import { useState } from "react";
import { MapPin, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ListingFilterBar } from "@/components/listing-filter-bar";
import { ListingMap } from "@/components/map/listing-map";
import { DEFAULT_LISTING_FILTERS, filterListings, type ListingFilters } from "@/lib/filter-listings";
import { fetchListings } from "@/lib/data";
import { useAsyncData } from "@/lib/use-async-data";

export default function MapPage() {
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_LISTING_FILTERS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const { data, loading, error, reload } = useAsyncData(fetchListings, []);

  const listings = data ?? [];
  const filtered = filterListings(listings, filters);
  const mappable = filtered.filter(
    (listing) => listing.latitude != null && listing.longitude != null
  );
  const missingPins = filtered.length - mappable.length;

  function updateFilters(next: Partial<ListingFilters>) {
    setFilters((current) => ({ ...current, ...next }));
    setActiveId(null);
  }

  function resetFilters() {
    setFilters(DEFAULT_LISTING_FILTERS);
    setActiveId(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-teal-700">
          Pokhara, Nepal · Map Search
        </p>
        <h1 className="mt-2 text-balance font-heading text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Explore rooms and flats by location
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
          Pins are synced with the filters below. Flatmate profiles never appear
          on the map.
        </p>
      </div>

      <div className="mt-6">
        <ListingFilterBar filters={filters} onChange={updateFilters} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin className="h-4 w-4 text-teal-700" />
          <span className="font-medium text-slate-900">
            {mappable.length} {mappable.length === 1 ? "pin" : "pins"}
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-xs text-slate-500">
            {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
          </span>
          {missingPins > 0 ? (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500">
                {missingPins} without a pin
              </span>
            </>
          ) : null}
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-700" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
            Booked
          </span>
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="h-[60vh] min-h-[420px] animate-pulse rounded-2xl border border-slate-200/90 bg-slate-100" />
        ) : error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load the map"
            description={error}
            action={
              <button
                type="button"
                onClick={reload}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            }
          />
        ) : mappable.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No pins match those filters"
            description="Try a different area or a wider price range to see listings on the map."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-9 items-center rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <ListingMap
            listings={mappable}
            activeId={activeId}
            onActiveChange={setActiveId}
            className="h-[60vh] min-h-[420px] lg:h-[68vh]"
          />
        )}
      </div>
    </div>
  );
}
