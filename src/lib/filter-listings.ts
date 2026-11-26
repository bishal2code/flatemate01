import type { FlatmateWithOwner, ListingWithOwner } from "@/lib/types";

export type ListingFilters = {
  query: string;
  area: string;
  price: string;
  type: string;
  sort: string;
};

export const DEFAULT_LISTING_FILTERS: ListingFilters = {
  query: "",
  area: "all",
  price: "all",
  type: "all",
  sort: "newest",
};

function matchesPrice(price: number, range: string): boolean {
  if (range === "under-10000") return price < 10000;
  if (range === "10000-20000") return price >= 10000 && price <= 20000;
  if (range === "above-20000") return price > 20000;
  return true;
}

export function filterListings(
  listings: ListingWithOwner[],
  filters: ListingFilters
): ListingWithOwner[] {
  const query = filters.query.trim().toLowerCase();

  const filtered = listings.filter((listing) => {
    if (filters.area !== "all" && listing.location !== filters.area) return false;
    if (filters.type !== "all" && listing.listing_type !== filters.type) return false;
    if (!matchesPrice(listing.price_npr, filters.price)) return false;

    if (query) {
      const haystack = [
        listing.title,
        listing.description ?? "",
        listing.location,
        listing.owner?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === "price-asc") return a.price_npr - b.price_npr;
    if (filters.sort === "price-desc") return b.price_npr - a.price_npr;
    return b.created_at.localeCompare(a.created_at);
  });
}

export type FlatmateFilters = {
  area: string;
  budget: string;
  occupation: string;
  smoking: string;
  drinking: string;
  tag: string;
};

export const DEFAULT_FLATMATE_FILTERS: FlatmateFilters = {
  area: "all",
  budget: "any",
  occupation: "all",
  smoking: "any",
  drinking: "any",
  tag: "all",
};

function matchesBudget(budget: number | null, range: string): boolean {
  if (range === "any") return true;
  if (budget == null) return false;
  if (range === "up-to-9000") return budget <= 9000;
  if (range === "up-to-12000") return budget <= 12000;
  if (range === "above-12000") return budget > 12000;
  return true;
}

function matchesOccupation(profile: FlatmateWithOwner, value: string): boolean {
  if (value === "all") return true;
  if (value === "remote") return profile.tags.includes("Remote / Freelancer");
  if (value === "hospitality") {
    return profile.tags.includes("Hospitality / Tourism");
  }
  return profile.occupation_type === value;
}

export function filterFlatmates(
  profiles: FlatmateWithOwner[],
  filters: FlatmateFilters
): FlatmateWithOwner[] {
  const tag = filters.tag.toLowerCase();

  return profiles
    .filter((profile) => {
      if (filters.area !== "all" && profile.location !== filters.area) {
        return false;
      }
      if (!matchesBudget(profile.budget_npr, filters.budget)) return false;
      if (!matchesOccupation(profile, filters.occupation)) return false;
      if (filters.smoking === "non-smoking" && profile.smoking_allowed) {
        return false;
      }
      if (filters.smoking === "smoking" && !profile.smoking_allowed) {
        return false;
      }
      if (filters.drinking === "no-drinking" && profile.drinking_allowed) {
        return false;
      }
      if (filters.drinking === "drinking" && !profile.drinking_allowed) {
        return false;
      }
      if (
        filters.tag !== "all" &&
        !profile.tags.some((item) => item.toLowerCase() === tag)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
