import { describe, expect, it } from "vitest";
import {
  DEFAULT_FLATMATE_FILTERS,
  DEFAULT_LISTING_FILTERS,
  filterFlatmates,
  filterListings,
} from "@/lib/filter-listings";
import type { FlatmateWithOwner, ListingWithOwner } from "@/lib/types";

const listing = (overrides: Partial<ListingWithOwner> = {}): ListingWithOwner => ({
  id: "listing-1",
  created_at: "2026-11-20T00:00:00Z",
  user_id: "owner-1",
  title: "Sunny room near Phewa Lake",
  description: "Quiet and bright.",
  listing_type: "room",
  location: "Lakeside",
  price_npr: 12000,
  latitude: 28.2,
  longitude: 83.9,
  image_urls: [],
  is_booked: false,
  owner: null,
  ...overrides,
});

const flatmate = (
  overrides: Partial<FlatmateWithOwner> = {}
): FlatmateWithOwner => ({
  id: "flatmate-1",
  created_at: "2026-11-20T00:00:00Z",
  user_id: "user-1",
  title: "Calm flatmate wanted",
  bio: "Quiet and tidy.",
  age: 24,
  occupation_type: "working_professional",
  location: "Bagar",
  budget_npr: 10000,
  flat_ownership: "rented",
  available_from: null,
  max_occupants: 2,
  smoking_allowed: false,
  drinking_allowed: false,
  late_night: false,
  language: "Nepali, English",
  food_habits: "Vegetarian",
  gender: null,
  preferred_flatmate_gender: null,
  religion: null,
  tags: ["quiet", "non-smoker"],
  owner: null,
  ...overrides,
});

describe("filterListings", () => {
  it("filters by area, price, and type", () => {
    const listings = [
      listing(),
      listing({
        id: "listing-2",
        listing_type: "flat",
        location: "Bagar",
        price_npr: 25000,
      }),
    ];

    expect(
      filterListings(listings, {
        ...DEFAULT_LISTING_FILTERS,
        area: "Lakeside",
        price: "under-10000",
      })
    ).toHaveLength(0);

    expect(
      filterListings(listings, {
        ...DEFAULT_LISTING_FILTERS,
        type: "flat",
        price: "above-20000",
      })
    ).toHaveLength(1);
  });

  it("searches title, description, location, and owner name", () => {
    const listings = [
      listing({
        owner: {
          id: "owner-1",
          created_at: "2026-01-01T00:00:00Z",
          name: "Sita Adhikari",
          email: "sita@example.com",
          phone: null,
          photo_url: null,
          role: "owner",
        },
      }),
    ];

    expect(
      filterListings(listings, { ...DEFAULT_LISTING_FILTERS, query: "sita" })
    ).toHaveLength(1);
  });

  it("sorts by price", () => {
    const listings = [
      listing({ id: "a", price_npr: 20000 }),
      listing({ id: "b", price_npr: 8000 }),
    ];

    expect(
      filterListings(listings, {
        ...DEFAULT_LISTING_FILTERS,
        sort: "price-asc",
      }).map((item) => item.id)
    ).toEqual(["b", "a"]);
  });
});

describe("filterFlatmates", () => {
  it("filters non-smoking profiles", () => {
    const profiles = [
      flatmate(),
      flatmate({ id: "flatmate-2", smoking_allowed: true }),
    ];

    expect(
      filterFlatmates(profiles, {
        ...DEFAULT_FLATMATE_FILTERS,
        smoking: "non-smoking",
      })
    ).toHaveLength(1);
  });

  it("filters by tag", () => {
    expect(
      filterFlatmates([flatmate()], {
        ...DEFAULT_FLATMATE_FILTERS,
        tag: "quiet",
      })
    ).toHaveLength(1);
  });

  it("maps remote occupation to its tag", () => {
    const profiles = [
      flatmate({
        occupation_type: "other",
        tags: ["Remote / Freelancer", "quiet"],
      }),
    ];

    expect(
      filterFlatmates(profiles, {
        ...DEFAULT_FLATMATE_FILTERS,
        occupation: "remote",
      })
    ).toHaveLength(1);
  });
});
