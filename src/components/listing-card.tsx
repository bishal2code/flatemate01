import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { ListingVisual } from "@/components/listing-visual";
import { StatusBadge } from "@/components/status-badge";
import { listingTypeLabel } from "@/lib/format";
import type { ContactRequestStatus, ListingWithOwner } from "@/lib/types";

export function ListingCard({
  listing,
  requestStatus,
  isOwner = false,
}: {
  listing: ListingWithOwner;
  requestStatus?: ContactRequestStatus | null;
  isOwner?: boolean;
}) {
  const ownerName = listing.owner?.name ?? "RoomFinder";
  const contactLabel = isOwner
    ? "Your listing"
    : requestStatus === "accepted"
      ? "Contact unlocked"
      : requestStatus === "pending"
        ? "Requested"
        : "Contact hidden";
  const ContactIcon =
    requestStatus === "accepted" ? ShieldCheck : requestStatus === "pending" ? Clock3 : Lock;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300">
      <Link href={`/listings/${listing.id}`} className="block">
        <ListingVisual
          title={listing.title}
          imageUrls={listing.image_urls}
          priceNpr={listing.price_npr}
          className="aspect-[16/9] rounded-none border-0 border-b border-slate-200/70"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-heading text-[15px] font-semibold leading-snug text-slate-900">
            <Link href={`/listings/${listing.id}`} className="hover:text-teal-700">
              {listing.title}
            </Link>
          </h3>
          <StatusBadge kind={listing.is_booked ? "booked" : "available"} />
        </div>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{listing.location}</span>
          <span className="text-slate-300">·</span>
          <span>{listingTypeLabel(listing.listing_type)}</span>
          <span className="text-slate-300">·</span>
          <span>By {ownerName}</span>
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {listing.description || "A clean, well-connected home in Pokhara."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
            <ContactIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{contactLabel}</span>
          </span>
          <Link
            href={`/listings/${listing.id}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
