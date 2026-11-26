"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { MAX_LISTING_PHOTOS, MAX_PHOTO_MB } from "@/lib/constants";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const PHOTO_BUCKET = "listing-photos";

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };
    image.src = url;
  });
}

async function compressImage(file: File): Promise<string> {
  const image = await loadImage(file);
  const maxDimension = 1400;
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare the image.");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", 0.78);
}

async function uploadPhoto(dataUrl: string): Promise<string> {
  if (!isSupabaseConfigured) return dataUrl;

  try {
    const blob = await (await fetch(dataUrl)).blob();
    const path = `listings/${crypto.randomUUID()}.jpg`;
    const { error } = await getSupabaseClient()
      .storage.from(PHOTO_BUCKET)
      .upload(path, blob, { contentType: "image/jpeg", upsert: false });

    if (error) return dataUrl;

    const { data } = getSupabaseClient().storage
      .from(PHOTO_BUCKET)
      .getPublicUrl(path);
    return data.publicUrl || dataUrl;
  } catch {
    return dataUrl;
  }
}

export function PhotoUploader({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [inlineFallback, setInlineFallback] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const available = MAX_LISTING_PHOTOS - value.length;
    if (available <= 0) {
      toast.error(`You can add up to ${MAX_LISTING_PHOTOS} photos.`);
      return;
    }

    const selected = Array.from(files).slice(0, available);
    setUploading(true);
    const nextUrls: string[] = [];

    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image.`);
        continue;
      }
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        toast.error(`${file.name} is larger than ${MAX_PHOTO_MB} MB.`);
        continue;
      }

      try {
        const dataUrl = await compressImage(file);
        if (dataUrl.length > 2_900_000) {
          toast.error(`${file.name} is still too large after compression.`);
          continue;
        }
        const url = await uploadPhoto(dataUrl);
        if (url === dataUrl && !inlineFallback) {
          setInlineFallback(true);
          toast.warning(
            "Storage bucket not found — photos are kept inline for this demo."
          );
        }
        nextUrls.push(url);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : `Could not process ${file.name}.`
        );
      }
    }

    if (nextUrls.length > 0) {
      onChange([...value, ...nextUrls].slice(0, MAX_LISTING_PHOTOS));
    }

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removePhoto(index: number) {
    onChange(value.filter((_, current) => current !== index));
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {value.map((url, index) => (
          <div
            key={`${url.slice(0, 24)}-${index}`}
            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Listing photo ${index + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => removePhoto(index)}
              className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-slate-900/70 text-white transition-colors hover:bg-slate-900"
              aria-label={`Remove photo ${index + 1}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {index === 0 ? (
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                Cover
              </span>
            ) : null}
          </div>
        ))}

        {value.length < MAX_LISTING_PHOTOS ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition-colors hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            <span className="text-[11px] font-medium">
              {uploading ? "Processing…" : "Add photo"}
            </span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />
      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        Up to {MAX_LISTING_PHOTOS} photos, {MAX_PHOTO_MB} MB each. Photos are
        compressed in your browser. The first photo becomes the cover.
      </p>
    </div>
  );
}
