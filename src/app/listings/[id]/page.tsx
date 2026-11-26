"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock3,
  Home,
  MapPin,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ContactPanel } from "@/components/contact-panel";
import { EmptyState } from "@/components/empty-state";
import { ListingVisual } from "@/components/listing-visual";
import { ListingMap } from "@/components/map/listing-map";
import { useUser } from "@/components/providers/user-provider";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  deleteListing,
  fetchListing,
  setListingBooked,
} from "@/lib/data";
import {
  formatDate,
  formatNpr,
  listingTypeLabel,
} from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : (params.id?.[0] ?? "");
  const router = useRouter();
  const { currentUser } = useUser();
  const { data: listing, loading, error, reload } = useAsyncData(
    () => fetchListing(id),
    [id]
  );
  const [selected, setSelected] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="aspect-[16/9] animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={RefreshCw}
          title="Could not load this listing"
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

  if (!listing) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={Home}
          title="Listing not found"
          description="This listing may have been removed, or the link is incorrect."
          action={
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
            >
              Back to Browse
            </Link>
          }
        />
      </div>
    );
  }

  const images = listing.image_urls ?? [];
  const isAuthor = currentUser?.id === listing.user_id;
  const galleryCount = images.length > 0 ? Math.min(images.length, 5) : 3;
  const activeImage = images[selected] ?? null;

  async function handleDelete() {
    if (!listing) return;
    setDeleting(true);
    try {
      await deleteListing(listing.id);
      toast.success("Listing deleted");
      router.push("/");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the listing."
      );
    } finally {
      setDeleting(false);
    }
  }

  async function toggleBooked() {
    if (!listing) return;
    setUpdatingStatus(true);
    try {
      await setListingBooked(listing.id, !listing.is_booked);
      toast.success(
        listing.is_booked ? "Marked as available" : "Marked as booked"
      );
      reload();
    } catch (statusError) {
      toast.error(
        statusError instanceof Error
          ? statusError.message
          : "Could not update the listing."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {isAuthor ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleBooked}
              disabled={updatingStatus}
              className="rounded-xl"
            >
              {listing.is_booked ? (
                <>
                  <Clock3 className="h-3.5 w-3.5" />
                  Mark Available
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Mark as Booked
                </>
              )}
            </Button>
            <Link
              href={`/listings/${listing.id}/edit`}
              className="inline-flex h-7 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-[0.8rem] font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Link>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="rounded-xl"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              <span>{listing.location}</span>
              <span className="text-slate-300">·</span>
              <span>{listingTypeLabel(listing.listing_type)}</span>
              <span className="text-slate-300">·</span>
              <span>By {listing.owner?.name ?? "RoomFinder"}</span>
              <span className="text-slate-300">·</span>
              <span>Posted {formatDate(listing.created_at)}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
              <h1 className="max-w-2xl text-balance font-heading text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {listing.title}
              </h1>
              <StatusBadge kind={listing.is_booked ? "booked" : "available"} />
            </div>

            <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {formatNpr(listing.price_npr)}
              <span className="font-sans text-sm font-normal text-slate-500">
                /month
              </span>
            </p>
          </div>

          <div>
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2">
              <ListingVisual
                title={listing.title}
                imageUrls={activeImage ? [activeImage] : []}
                priceNpr={listing.price_npr}
                variant={activeImage ? undefined : ((selected % 3) as 0 | 1 | 2)}
                className="aspect-[16/9]"
              />
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {Array.from({ length: galleryCount }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={
                    selected === index
                      ? "overflow-hidden rounded-lg ring-2 ring-teal-700 ring-offset-2 ring-offset-background"
                      : "overflow-hidden rounded-lg opacity-80 transition-opacity hover:opacity-100"
                  }
                  aria-label={`View image ${index + 1}`}
                >
                  <ListingVisual
                    title={`${listing.title} view ${index + 1}`}
                    imageUrls={images[index] ? [images[index]] : []}
                    variant={images.length === 0 ? ((index % 3) as 0 | 1 | 2) : undefined}
                    showPrice={false}
                    className="aspect-[4/3] rounded-lg"
                  />
                </button>
              ))}
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="font-heading text-lg font-semibold text-slate-900">
              About this place
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {listing.description ||
                "A clean, well-connected home in Pokhara. Contact the poster to learn more about the room, utilities, and move-in date."}
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{listingTypeLabel(listing.listing_type)}</span>
              <span className="text-slate-300">·</span>
              <span>{listing.location}</span>
              <span className="text-slate-300">·</span>
              <span>{formatNpr(listing.price_npr)}/mo</span>
              <span className="text-slate-300">·</span>
              <span>{listing.is_booked ? "Booked" : "Available"}</span>
              {images.length > 0 ? (
                <>
                  <span className="text-slate-300">·</span>
                  <span>
                    {images.length} {images.length === 1 ? "photo" : "photos"}
                  </span>
                </>
              ) : null}
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-semibold text-slate-900">
                Location
              </h2>
              {listing.latitude != null && listing.longitude != null ? (
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {listing.latitude.toFixed(5)}, {listing.longitude.toFixed(5)}
                </span>
              ) : null}
            </div>
            <div className="mt-3">
              {listing.latitude != null && listing.longitude != null ? (
                <ListingMap
                  listings={[listing]}
                  showPreview={false}
                  className="h-64"
                />
              ) : (
                <div className="grid h-40 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                  No map pin was added for this listing.
                </div>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              The pin shows the general area, not an exact address.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-20">
            <ContactPanel
              targetType="listing"
              targetId={listing.id}
              owner={listing.owner}
              isBooked={listing.is_booked}
              onChanged={reload}
            />
          </div>
        </aside>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this listing?</DialogTitle>
            <DialogDescription>
              This removes the listing and its public details. Contact requests
              already sent will remain in the dashboard.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-xl"
            >
              {deleting ? "Deleting…" : "Delete listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
