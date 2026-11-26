"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Map as MapIcon,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useUser } from "@/components/providers/user-provider";
import { EmptyState } from "@/components/empty-state";
import { ListingCard } from "@/components/listing-card";
import { ListingFilterBar } from "@/components/listing-filter-bar";
import { LoadingGrid } from "@/components/loading-grid";
import { MetricStrip } from "@/components/metric-strip";
import { ProgressBar } from "@/components/progress-bar";
import { LISTINGS_PAGE_SIZE } from "@/lib/constants";
import { fetchContactRequestsForUser, fetchListings } from "@/lib/data";
import {
  DEFAULT_LISTING_FILTERS,
  filterListings,
  type ListingFilters,
} from "@/lib/filter-listings";
import { percent } from "@/lib/format";
import type { ContactRequestStatus } from "@/lib/types";
import { useAsyncData } from "@/lib/use-async-data";

export default function BrowsePage() {
  const { currentUser } = useUser();
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_LISTING_FILTERS);
  const [page, setPage] = useState(1);

  const listingsState = useAsyncData(fetchListings, []);
  const requestsState = useAsyncData(
    async () => {
      if (!currentUser) return [];
      return fetchContactRequestsForUser(currentUser.id);
    },
    [currentUser?.id]
  );

  const listings = listingsState.data ?? [];
  const filtered = filterListings(listings, filters);
  const pageCount = Math.max(1, Math.ceil(filtered.length / LISTINGS_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice(
    (safePage - 1) * LISTINGS_PAGE_SIZE,
    safePage * LISTINGS_PAGE_SIZE
  );

  const available = listings.filter((listing) => !listing.is_booked).length;
  const booked = listings.length - available;
  const openPercent = percent(available, listings.length);

  const requestStatusMap = new Map<string, ContactRequestStatus>();
  for (const request of requestsState.data ?? []) {
    if (request.requester_id === currentUser?.id) {
      requestStatusMap.set(request.target_id, request.status);
    }
  }

  function updateFilters(next: Partial<ListingFilters>) {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_LISTING_FILTERS);
    setPage(1);
  }

  const loading =
    listingsState.loading || (Boolean(currentUser) && requestsState.loading);
  const error = listingsState.error ?? requestsState.error;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-teal-700">
            Pokhara, Nepal · Browse Rooms & Flats
          </p>
          <h1 className="mt-2 max-w-2xl text-balance font-heading text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Verified rooms & flats in Pokhara
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
            Find a room or flat by area, price, and type. Phone and email stay
            hidden until a contact request is accepted.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/map"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <MapIcon className="h-4 w-4" />
            Open Map
          </Link>
          <Link
            href="/listings/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Post Room
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-5">
        <MetricStrip
          metrics={[
            {
              label: "Total Listings",
              value: String(listings.length),
              note: "Across 12 Pokhara areas",
            },
            {
              label: "Available Now",
              value: String(available),
              note: "Open for contact",
              accent: true,
            },
            {
              label: "Booked",
              value: String(booked),
              note: "Marked by owners",
            },
            {
              label: "Contact Privacy",
              value: "100%",
              note: "0 numbers shown pre-accept",
            },
          ]}
          className="border-b border-slate-100 pb-5"
        />
        <div className="pt-5">
          <ProgressBar
            label="Pokhara Rental Availability"
            value={available}
            total={listings.length}
            valueLabel={`${openPercent}% open (${available} of ${listings.length})`}
          />
        </div>
      </div>

      <div className="mt-5">
        <ListingFilterBar filters={filters} onChange={updateFilters} />
      </div>

      <div className="mt-5">
        {loading ? (
          <LoadingGrid count={6} />
        ) : error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load listings"
            description={error}
            action={
              <button
                type="button"
                onClick={listingsState.reload}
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
            title="No listings match those filters"
            description="Try a wider price range or a different Pokhara area."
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
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pageItems.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  requestStatus={requestStatusMap.get(listing.id) ?? null}
                  isOwner={listing.user_id === currentUser?.id}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing {(safePage - 1) * LISTINGS_PAGE_SIZE + 1}–
                {Math.min(safePage * LISTINGS_PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length} listings
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  disabled={safePage === 1}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                {Array.from({ length: pageCount }).map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={pageNumber === safePage ? "page" : undefined}
                      className={
                        pageNumber === safePage
                          ? "h-8 min-w-8 rounded-lg bg-teal-700 px-2 font-mono text-xs tabular-nums text-white"
                          : "h-8 min-w-8 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs tabular-nums text-slate-600 hover:bg-slate-50"
                      }
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPage(Math.min(pageCount, safePage + 1))}
                  disabled={safePage === pageCount}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
