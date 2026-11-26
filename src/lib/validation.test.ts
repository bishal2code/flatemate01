import { describe, expect, it } from "vitest";
import {
  allowedListingTypes,
  validateFlatmateInput,
  validateListingInput,
  type ListingFormValues,
} from "@/lib/validation";

const listing = (overrides: Partial<ListingFormValues> = {}): ListingFormValues => ({
  title: "Sunny room near the lake",
  listing_type: "room",
  location: "Lakeside",
  price_npr: 12000,
  description: "A calm room with a mountain view.",
  latitude: 28.2096,
  longitude: 83.9556,
  image_urls: [],
  ...overrides,
});

describe("allowedListingTypes", () => {
  it("lets owners publish rooms and flats", () => {
    expect(allowedListingTypes("owner")).toEqual(["room", "flat"]);
  });

  it("locks normal users to shared rooms", () => {
    expect(allowedListingTypes("user")).toEqual(["shared_room"]);
  });

  it("keeps an existing type available when editing", () => {
    expect(allowedListingTypes("user", "room")).toEqual(["shared_room", "room"]);
  });
});

describe("validateListingInput", () => {
  it("accepts a valid owner listing", () => {
    expect(validateListingInput(listing(), "owner")).toEqual([]);
  });

  it("rejects a normal user publishing a full flat", () => {
    expect(
      validateListingInput(listing({ listing_type: "flat" }), "user")
    ).toContain("Normal users can publish shared rooms.");
  });

  it("rejects a zero rent", () => {
    expect(validateListingInput(listing({ price_npr: 0 }), "owner")).toContain(
      "Monthly rent must be a whole number greater than 0."
    );
  });

  it("rejects a partial map pin", () => {
    expect(
      validateListingInput(listing({ longitude: null }), "owner")
    ).toContain("Choose both a latitude and longitude, or leave the map pin empty.");
  });

  it("rejects more than five photos", () => {
    expect(
      validateListingInput(
        listing({ image_urls: ["a", "b", "c", "d", "e", "f"] }),
        "owner"
      )
    ).toContain("Add no more than 5 photos.");
  });

  it("rejects an unknown area", () => {
    expect(
      validateListingInput(listing({ location: "Kathmandu" }), "owner")
    ).toContain("Choose a Pokhara area.");
  });
});

describe("validateFlatmateInput", () => {
  it("accepts a valid profile", () => {
    expect(
      validateFlatmateInput({
        title: "Calm flatmate wanted",
        bio: "I work from home and keep things quiet.",
        age: 24,
        location: "Bagar",
        budget_npr: 10000,
        max_occupants: 2,
        tags: ["quiet", "non-smoker"],
      })
    ).toEqual([]);
  });

  it("rejects an age below 18", () => {
    expect(
      validateFlatmateInput({
        title: "Calm flatmate wanted",
        bio: "",
        age: 17,
        location: "Bagar",
        budget_npr: 10000,
        max_occupants: 2,
        tags: [],
      })
    ).toContain("Age must be between 18 and 90.");
  });

  it("rejects an overlong tag", () => {
    expect(
      validateFlatmateInput({
        title: "Calm flatmate wanted",
        bio: "",
        age: 24,
        location: "Bagar",
        budget_npr: 10000,
        max_occupants: 2,
        tags: ["this tag is definitely too long"],
      })
    ).toContain("Each tag must be 20 characters or fewer.");
  });
});
