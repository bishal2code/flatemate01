"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, RefreshCw, SearchX } from "lucide-react";

import { useUser } from "@/components/providers/user-provider";
import { EmptyState } from "@/components/empty-state";
import { FlatmateCard } from "@/components/flatmate-card";
import { FlatmateFilterBar } from "@/components/flatmate-filter-bar"; // reuse generic filter bar component
import { LoadingGrid } from "@/components/loading-grid";
import { MetricStrip } from "@/components/metric-strip";
import { ProgressBar } from "@/components/progress-bar";
import { LISTINGS_PAGE_SIZE } from "@/lib/constants";
import {
  DEFAULT_FLATMATE_FILTERS,
  filterFlatmates,
  type FlatmateFilters,
} from "@/lib/filter-listings";
import { percent } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import { fetchFlatmates } from "@/lib/data";

export default function FlatmatesPage() {
  const { currentUser } = useUser();
  const [filters, setFilters] = useState<FlatmateFilters>(DEFAULT_FLATMATE_FILTERS);
  const [page, setPage] = useState(1);

  const flatmatesState = useAsyncData(fetchFlatmates, []);
  const flatmates = flatmatesState.data ?? [];

  const filtered = filterFlatmates(flatmates, filters);
  const pageCount = Math.max(1, Math.ceil(filtered.length / LISTINGS_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice(
    (safePage - 1) * LISTINGS_PAGE_SIZE,
    safePage * LISTINGS_PAGE_SIZE,
  );

  const matchingNow = filtered.length; // all filtered profiles are compatible with current filters
  const progress = percent(matchingNow, filtered.length);

  function updateFilters(next: Partial<FlatmateFilters>) {
    setFilters((c) => ({ ...c, ...next }));
    setPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_FLATMATE_FILTERS);
    setPage(1);
  }

  const loading = flatmatesState.loading;
  const error = flatmatesState.error;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Page intro */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-teal-700">
            Pokhara, Nepal · Find Flatmates
          </p>
          <h1 className="mt-2 max-w-2xl text-balance font-heading text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Compatible Flatmates in Pokhara
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
            Choose a profile that matches your lifestyle. Contact details stay hidden until a request is accepted.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/flatmates/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Add Flatmate
          </Link>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-5">
        <MetricStrip
          metrics={[
            { label: "Profiles", value: String(filtered.length), note: "All flatmate profiles" },
            { label: "Compatible Now", value: String(matchingNow), note: "Matches your filters", accent: true },
            { label: "Owned Flats", value: String(filtered.filter((f) => f.flat_ownership === "own").length), note: "Owners" },
            { label: "Rented Flats", value: String(filtered.filter((f) => f.flat_ownership === "rented").length), note: "Rented" },
          ]}
          className="border-b border-slate-100 pb-5"
        />
        <div className="pt-5">
          <ProgressBar
            label="Flatmate Match Coverage"
            value={matchingNow}
            total={filtered.length}
            valueLabel={`${percent(matchingNow, filtered.length)}% match`}
          />
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-5">
        <FlatmateFilterBar filters={filters} onChange={updateFilters} />
      </div>

      {/* Grid / states */}
      <div className="mt-5">
        {loading ? (
          <LoadingGrid count={6} />
        ) : error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load flatmates"
            description={String(error)}
            action={
              <button
                type="button"
                onClick={flatmatesState.reload}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            }
          />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No flatmates match those filters"
            description="Try a wider area, budget or different lifestyle options."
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageItems.map((profile) => (
              <FlatmateCard
                key={profile.id}
                profile={profile}
                requestStatus={null}
                isOwner={false}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
