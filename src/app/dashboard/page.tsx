"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Home,
  Inbox,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { MetricStrip } from "@/components/metric-strip";
import { RequireDemoUser } from "@/components/no-demo-user";
import { useUser } from "@/components/providers/user-provider";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { REQUESTS_CHANGED_EVENT } from "@/lib/constants";
import {
  deleteFlatmate,
  deleteListing,
  fetchContactRequestsForUser,
  fetchFlatmatesForUser,
  fetchListingsForUser,
  respondToContactRequest,
  setListingBooked,
} from "@/lib/data";
import { formatDate, formatNpr, listingTypeLabel } from "@/lib/format";
import {
  canRespondToRequest,
  canViewContactDetails,
} from "@/lib/request-rules";
import type {
  ContactRequestStatus,
  ContactRequestWithDetails,
  DemoUser,
  FlatmateRequirement,
  Listing,
} from "@/lib/types";
import { useAsyncData } from "@/lib/use-async-data";

type DashboardData = {
  listings: Listing[];
  flatmates: FlatmateRequirement[];
  requests: ContactRequestWithDetails[];
};

function ContactInfo({ user }: { user: DemoUser | null }) {
  if (!user) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3 py-2 text-xs text-teal-900">
      {user.phone ? (
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
          <Phone className="h-3.5 w-3.5 text-teal-700" />
          {user.phone}
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <Mail className="h-3.5 w-3.5 text-teal-700" />
        {user.email}
      </span>
    </div>
  );
}

function DashboardContent() {
  const { currentUser } = useUser();
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, loading, error, reload } = useAsyncData<DashboardData>(
    async () => {
      if (!currentUser) {
        return { listings: [], flatmates: [], requests: [] };
      }
      const [listings, flatmates, requests] = await Promise.all([
        fetchListingsForUser(currentUser.id),
        fetchFlatmatesForUser(currentUser.id),
        fetchContactRequestsForUser(currentUser.id),
      ]);
      return { listings, flatmates, requests };
    },
    [currentUser?.id]
  );

  if (!currentUser) return null;

  const listings = data?.listings ?? [];
  const flatmates = data?.flatmates ?? [];
  const requests = data?.requests ?? [];

  const received = requests.filter((req) => req.owner_id === currentUser.id);
  const sent = requests.filter((req) => req.requester_id === currentUser.id);
  const pendingIncoming = received.filter((req) => req.status === "pending").length;
  const acceptedCount = requests.filter((req) => req.status === "accepted").length;

  async function handleRespond(
    id: string,
    status: Extract<ContactRequestStatus, "accepted" | "rejected">
  ) {
    setBusyId(id);
    try {
      await respondToContactRequest(id, status);
      window.dispatchEvent(new Event(REQUESTS_CHANGED_EVENT));
      toast.success(
        status === "accepted" ? "Contact request accepted" : "Contact request rejected"
      );
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update request.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleBooked(listing: Listing) {
    setBusyId(listing.id);
    try {
      await setListingBooked(listing.id, !listing.is_booked);
      toast.success(
        !listing.is_booked ? "Marked as booked" : "Marked as available"
      );
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteListing(id: string) {
    setBusyId(id);
    try {
      await deleteListing(id);
      toast.success("Listing deleted");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete listing.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteFlatmate(id: string) {
    setBusyId(id);
    try {
      await deleteFlatmate(id);
      toast.success("Flatmate profile deleted");
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete flatmate profile."
      );
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={RefreshCw}
          title="Could not load dashboard"
          description={error}
          action={
            <Button onClick={reload} className="h-9 rounded-xl px-3">
              <RefreshCw className="h-4 w-4" />
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-teal-700">
            {currentUser.role === "owner" ? "Owner" : "Seeker"} · {currentUser.name}
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-semibold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your listings, flatmate profiles, and contact requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/listings/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Post Listing
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Browse Rooms
          </Link>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <MetricStrip
          metrics={[
            { label: "My Listings", value: String(listings.length) },
            { label: "Flatmate Profiles", value: String(flatmates.length) },
            {
              label: "Pending Incoming",
              value: String(pendingIncoming),
              accent: pendingIncoming > 0,
            },
            { label: "Accepted Contacts", value: String(acceptedCount) },
          ]}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-slate-900">
              <Inbox className="h-4 w-4 text-teal-700" />
              Requests Received
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {received.length}
            </span>
          </div>

          {received.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No incoming contact requests yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {received.map((request) => {
                const canRespond = canRespondToRequest({
                  request,
                  viewerId: currentUser.id,
                });
                const showContact = canViewContactDetails({
                  request,
                  viewerId: currentUser.id,
                });
                const isBusy = busyId === request.id;

                return (
                  <li
                    key={request.id}
                    className="rounded-xl border border-slate-200/80 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={request.targetHref}
                          className="font-medium text-slate-900 hover:text-teal-700"
                        >
                          {request.targetTitle}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          From {request.requester?.name ?? "User"} ·{" "}
                          {formatDate(request.created_at)}
                        </p>
                      </div>
                      <StatusBadge kind={request.status} />
                    </div>

                    {request.message ? (
                      <p className="mt-2 text-sm text-slate-600">{request.message}</p>
                    ) : null}

                    {showContact ? <ContactInfo user={request.requester} /> : null}

                    {canRespond ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleRespond(request.id, "accepted")}
                          className="h-8 rounded-lg bg-teal-700 px-3 text-white hover:bg-teal-800"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleRespond(request.id, "rejected")}
                          className="h-8 rounded-lg px-3"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-slate-900">
              <Send className="h-4 w-4 text-teal-700" />
              Requests Sent
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {sent.length}
            </span>
          </div>

          {sent.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You have not sent any contact requests yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {sent.map((request) => {
                const showContact = canViewContactDetails({
                  request,
                  viewerId: currentUser.id,
                });

                return (
                  <li
                    key={request.id}
                    className="rounded-xl border border-slate-200/80 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={request.targetHref}
                          className="font-medium text-slate-900 hover:text-teal-700"
                        >
                          {request.targetTitle}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          To {request.owner?.name ?? "Owner"} ·{" "}
                          {formatDate(request.created_at)}
                        </p>
                      </div>
                      <StatusBadge kind={request.status} />
                    </div>

                    {request.message ? (
                      <p className="mt-2 text-sm text-slate-600">{request.message}</p>
                    ) : null}

                    {showContact ? (
                      <ContactInfo user={request.owner} />
                    ) : (
                      <p className="mt-2 text-[11px] text-slate-400">
                        Contact details stay hidden until accepted.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-slate-900">
            <Home className="h-4 w-4 text-teal-700" />
            My Listings
          </h2>
          <Link
            href="/listings/new"
            className="text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            + New listing
          </Link>
        </div>

        {listings.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            You have not posted any rooms or flats yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {listings.map((listing) => {
              const isBusy = busyId === listing.id;
              return (
                <div
                  key={listing.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/listings/${listing.id}`}
                        className="font-medium text-slate-900 hover:text-teal-700"
                      >
                        {listing.title}
                      </Link>
                      <StatusBadge
                        kind={listing.is_booked ? "booked" : "available"}
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {listing.location} · {listingTypeLabel(listing.listing_type)} ·{" "}
                      <span className="font-mono tabular-nums">
                        {formatNpr(listing.price_npr)}/mo
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleToggleBooked(listing)}
                      className="h-8 rounded-lg px-2.5 text-xs"
                    >
                      {listing.is_booked ? "Mark Available" : "Mark Booked"}
                    </Button>
                    <Link
                      href={`/listings/${listing.id}/edit`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleDeleteListing(listing.id)}
                      className="h-8 rounded-lg px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-slate-900">
            <Users className="h-4 w-4 text-teal-700" />
            My Flatmate Profiles
          </h2>
          <Link
            href="/flatmates"
            className="text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            Browse flatmates
          </Link>
        </div>

        {flatmates.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            You have not created any flatmate profiles yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {flatmates.map((profile) => {
              const isBusy = busyId === profile.id;
              return (
                <div
                  key={profile.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/flatmates/${profile.id}`}
                        className="font-medium text-slate-900 hover:text-teal-700"
                      >
                        {profile.title}
                      </Link>
                      {profile.flat_ownership ? (
                        <StatusBadge kind={profile.flat_ownership} />
                      ) : (
                        <StatusBadge kind="active" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {profile.location}
                      {profile.budget_npr ? (
                        <>
                          {" "}
                          ·{" "}
                          <span className="font-mono tabular-nums">
                            {formatNpr(profile.budget_npr)}/mo
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/flatmates/${profile.id}/edit`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleDeleteFlatmate(profile.id)}
                      className="h-8 rounded-lg px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireDemoUser>
      <DashboardContent />
    </RequireDemoUser>
  );
}
