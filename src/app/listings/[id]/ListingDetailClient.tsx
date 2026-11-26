"use client";

import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock3,
  Home,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ContactPanel } from "@/components/contact-panel";
import { EmptyState } from "@/components/empty-state";
import { ListingVisual } from "@/components/listing-visual";
import { StatusBadge } from "@/components/status-badge";
import { ListingMap } from "@/components/map/listing-map";
import { useUser } from "@/components/providers/user-provider";
// duplicate import removed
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
import { formatDate, formatNpr, listingTypeLabel } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import Link from "next/link";

interface Props {
  id: string;
}

export default function ListingDetailClient({ id }: Props) {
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
          description={error as any}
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
        deleteError instanceof Error ? deleteError.message : "Could not delete the listing."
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
      toast.success(listing.is_booked ? "Marked as available" : "Marked as booked");
      reload();
    } catch (statusError) {
      toast.error(
        statusError instanceof Error ? statusError.message : "Could not update the listing."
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
        {isAuthor && (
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
              disabled={deleting}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        )}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <ListingVisual
            title={listing.title}
            imageUrls={activeImage ? [activeImage] : images}
            showPrice={false}
            className="aspect-[16/9]"
          />
          {images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.slice(0, galleryCount).map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                    index === selected ? "border-teal-600" : "border-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${listing.title} thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <StatusBadge kind={listing.is_booked ? "booked" : "available"} />
            <span className="text-sm text-muted-foreground">
              {listing.is_booked ? "Booked" : "Available"}
            </span>
          </div>
          <h1 className="text-2xl font-bold">{listing.title}</h1>
          <p className="text-muted-foreground">{listing.description}</p>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>{listingTypeLabel(listing.listing_type)}</span>
            <span>{formatNpr(listing.price_npr)}</span>
            <span>{formatDate(listing.created_at)}</span>
          </div>
          <ContactPanel
            targetType="listing"
            targetId={listing.id}
            owner={listing.owner}
            isBooked={listing.is_booked}
            onChanged={reload}
          />
        </div>
        <div className="h-80 lg:h-auto lg:min-h-[400px]">
          <ListingMap listings={[listing]} className="h-full" />
        </div>
      </div>
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete listing</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this listing? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
