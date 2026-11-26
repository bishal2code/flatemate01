"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Info, MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { PhotoUploader } from "@/components/forms/photo-uploader";
import { PinDropMap } from "@/components/map/pin-drop-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LISTING_TYPE_LABELS,
  POKHARA_AREAS,
} from "@/lib/constants";
import { createListing, updateListing } from "@/lib/data";
import type { DemoUser, Listing, ListingType } from "@/lib/types";
import {
  allowedListingTypes,
  validateListingInput,
} from "@/lib/validation";

export function ListingForm({
  currentUser,
  listing,
}: {
  currentUser: DemoUser;
  listing?: Listing;
}) {
  const router = useRouter();
  const allowedTypes = allowedListingTypes(
    currentUser.role,
    listing?.listing_type
  );

  const [title, setTitle] = useState(listing?.title ?? "");
  const [listingType, setListingType] = useState<ListingType>(
    listing?.listing_type ?? allowedTypes[0]
  );
  const [location, setLocation] = useState(listing?.location ?? "");
  const [price, setPrice] = useState(
    listing?.price_npr != null ? String(listing.price_npr) : ""
  );
  const [description, setDescription] = useState(listing?.description ?? "");
  const [imageUrls, setImageUrls] = useState<string[]>(listing?.image_urls ?? []);
  const [latitude, setLatitude] = useState<number | null>(
    listing?.latitude ?? null
  );
  const [longitude, setLongitude] = useState<number | null>(
    listing?.longitude ?? null
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function handleAreaChange(nextLocation: string) {
    setLocation(nextLocation);
    const area = POKHARA_AREAS.find((item) => item.name === nextLocation);
    if (area && latitude == null && longitude == null) {
      setLatitude(area.lat);
      setLongitude(area.lng);
    }
  }

  function useAreaCenter() {
    const area = POKHARA_AREAS.find((item) => item.name === location);
    if (!area) {
      toast.error("Choose a Pokhara area first.");
      return;
    }
    setLatitude(area.lat);
    setLongitude(area.lng);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);

    const values = {
      title,
      listing_type: listingType,
      location,
      price_npr: Number.parseInt(price, 10),
      description,
      latitude,
      longitude,
      image_urls: imageUrls,
    };

    const nextErrors = validateListingInput(
      values,
      currentUser.role,
      listing?.listing_type
    );

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      toast.error(nextErrors[0]);
      return;
    }

    setSubmitting(true);
    try {
      if (listing) {
        await updateListing(listing.id, {
          title: values.title.trim(),
          listing_type: values.listing_type,
          location: values.location,
          price_npr: values.price_npr,
          description: values.description.trim() || null,
          latitude: values.latitude,
          longitude: values.longitude,
          image_urls: values.image_urls,
        });
        toast.success("Listing updated");
        router.push(`/listings/${listing.id}`);
      } else {
        const created = await createListing({
          user_id: currentUser.id,
          title: values.title.trim(),
          listing_type: values.listing_type,
          location: values.location,
          price_npr: values.price_npr,
          description: values.description.trim() || null,
          latitude: values.latitude,
          longitude: values.longitude,
          image_urls: values.image_urls,
        });
        toast.success("Listing published");
        router.push(`/listings/${created.id}`);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save the listing."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={listing ? `/listings/${listing.id}` : "/"}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <p className="text-xs text-slate-500">
          {listing ? "Editing your listing" : "New listing"}
        </p>
      </div>

      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
          {listing ? "Edit listing" : "Post a room or flat"}
        </p>
        <h1 className="mt-1 text-balance font-heading text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {listing ? listing.title : "Publish a place in Pokhara"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
          Add the essentials, a clear description, and a map pin. Contact details
          stay private until you accept a request.
        </p>
      </div>

      {errors.length > 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <p className="font-medium">Please fix the following:</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          The basics
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="listing-title">Title</Label>
            <Input
              id="listing-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Sunny room near Phewa Lake"
              className="h-10 rounded-xl border-slate-200"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="listing-type">Property type</Label>
            <select
              id="listing-type"
              value={listingType}
              onChange={(event) =>
                setListingType(event.target.value as ListingType)
              }
              disabled={allowedTypes.length === 1}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 disabled:bg-slate-50 disabled:text-slate-500"
            >
              {allowedTypes.map((type) => (
                <option key={type} value={type}>
                  {LISTING_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {currentUser.role === "owner"
                ? "House owners can publish rooms and full flats."
                : "Normal users publish shared rooms. Owners publish rooms and flats."}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="listing-area">Pokhara area</Label>
            <select
              id="listing-area"
              value={location}
              onChange={(event) => handleAreaChange(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              required
            >
              <option value="">Choose an area</option>
              {POKHARA_AREAS.map((area) => (
                <option key={area.name} value={area.name}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="listing-price">Monthly rent (NPR)</Label>
            <Input
              id="listing-price"
              type="number"
              min={1}
              step={1}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="12000"
              className="h-10 rounded-xl border-slate-200 font-mono tabular-nums"
              required
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold text-slate-900">
          Description
        </h2>
        <div className="mt-4 space-y-1.5">
          <Label htmlFor="listing-description">About this place</Label>
          <Textarea
            id="listing-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the room, natural light, water supply, internet, and what makes the area convenient."
            className="min-h-32 rounded-xl border-slate-200"
            maxLength={1200}
          />
          <p className="text-[11px] text-slate-500">
            {description.length}/1200 characters
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-base font-semibold text-slate-900">
            Photos
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {imageUrls.length}/5
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Optional. Without photos, RoomFinder shows a clean Pokhara
          architectural illustration.
        </p>
        <div className="mt-4">
          <PhotoUploader value={imageUrls} onChange={setImageUrls} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-base font-semibold text-slate-900">
              Map pin
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click the map to place the listing. Drag the pin to adjust it.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={useAreaCenter}
              className="rounded-xl"
            >
              <MapPin className="h-3.5 w-3.5" />
              Use area center
            </Button>
            {latitude != null || longitude != null ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLatitude(null);
                  setLongitude(null);
                }}
                className="rounded-xl text-slate-500"
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-4">
          <PinDropMap
            latitude={latitude}
            longitude={longitude}
            onChange={(nextLatitude, nextLongitude) => {
              setLatitude(nextLatitude);
              setLongitude(nextLongitude);
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-slate-500">
          <span>Lat {latitude != null ? latitude.toFixed(5) : "—"}</span>
          <span>Lng {longitude != null ? longitude.toFixed(5) : "—"}</span>
          <span className="flex items-center gap-1 font-sans text-slate-400">
            <Info className="h-3 w-3" />
            Exact addresses are not shown publicly.
          </span>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href={listing ? `/listings/${listing.id}` : "/"}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <Button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-xl bg-teal-700 px-4 hover:bg-teal-800"
        >
          <Save className="h-4 w-4" />
          {submitting
            ? "Saving…"
            : listing
              ? "Save changes"
              : "Publish listing"}
        </Button>
      </div>
    </form>
  );
}
