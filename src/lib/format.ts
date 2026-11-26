import { AVATAR_COLORS, LISTING_TYPE_LABELS, OCCUPATION_LABELS } from "@/lib/constants";
import type { FlatOwnership, ListingType, OccupationType } from "@/lib/types";

export function formatNpr(value: number | null | undefined): string {
  if (value == null) return "—";
  return `NPR ${value.toLocaleString("en-IN")}`;
}

export function formatNprShort(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${value.toLocaleString("en-IN")}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatToday(date = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function avatarColorClass(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function listingTypeLabel(type: ListingType | string | null): string {
  if (type && type in LISTING_TYPE_LABELS) {
    return LISTING_TYPE_LABELS[type as ListingType];
  }
  return "Room";
}

export function occupationLabel(
  type: OccupationType | null,
  tags: string[] = []
): string {
  if (!type) return "—";
  if (type === "other") {
    const labelled = tags.find((tag) =>
      ["Remote / Freelancer", "Hospitality / Tourism"].includes(tag)
    );
    if (labelled) return labelled;
  }
  return OCCUPATION_LABELS[type] ?? "Other";
}

export function flatOwnershipLabel(value: FlatOwnership | null): string {
  if (value === "own") return "Own Flat";
  if (value === "rented") return "Rented Flat";
  return "—";
}

export function roleLabel(role: string | null | undefined): string {
  return role === "owner" ? "House Owner" : "Normal User";
}

export function percent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

export function visibleTags(tags: string[]): string[] {
  return tags.filter(
    (tag) =>
      !tag.startsWith("meta:") &&
      tag !== "Remote / Freelancer" &&
      tag !== "Hospitality / Tourism"
  );
}

export function truncate(value: string, length: number): string {
  if (value.length <= length) return value;
  return `${value.slice(0, length - 1).trimEnd()}…`;
}
