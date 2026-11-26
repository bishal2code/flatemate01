import { AREA_NAMES, MAX_LISTING_PHOTOS, MAX_TAG_LENGTH } from "@/lib/constants";
import type { ListingType, UserRole } from "@/lib/types";

export type ListingFormValues = {
  title: string;
  listing_type: ListingType;
  location: string;
  price_npr: number;
  description: string;
  latitude: number | null;
  longitude: number | null;
  image_urls: string[];
};

export type FlatmateFormValues = {
  title: string;
  bio: string;
  age: number | null;
  location: string;
  budget_npr: number | null;
  max_occupants: number | null;
  tags: string[];
};

export function allowedListingTypes(
  role: UserRole,
  existingType?: ListingType
): ListingType[] {
  const base: ListingType[] = role === "owner" ? ["room", "flat"] : ["shared_room"];
  if (existingType && !base.includes(existingType)) {
    return [...base, existingType];
  }
  return base;
}

export function validateListingInput(
  values: ListingFormValues,
  role: UserRole,
  existingType?: ListingType
): string[] {
  const errors: string[] = [];

  if (values.title.trim().length < 3) {
    errors.push("Title must be at least 3 characters.");
  }

  if (!allowedListingTypes(role, existingType).includes(values.listing_type)) {
    errors.push(
      role === "owner"
        ? "House owners can publish rooms and full flats."
        : "Normal users can publish shared rooms."
    );
  }

  if (!values.location.trim() || !(AREA_NAMES as readonly string[]).includes(values.location)) {
    errors.push("Choose a Pokhara area.");
  }

  if (
    !Number.isFinite(values.price_npr) ||
    !Number.isInteger(values.price_npr) ||
    values.price_npr <= 0
  ) {
    errors.push("Monthly rent must be a whole number greater than 0.");
  }

  if (values.image_urls.length > MAX_LISTING_PHOTOS) {
    errors.push(`Add no more than ${MAX_LISTING_PHOTOS} photos.`);
  }

  const hasLatitude = values.latitude != null;
  const hasLongitude = values.longitude != null;
  if (hasLatitude !== hasLongitude) {
    errors.push("Choose both a latitude and longitude, or leave the map pin empty.");
  }
  if (
    hasLatitude &&
    (!Number.isFinite(values.latitude) ||
      values.latitude! < -90 ||
      values.latitude! > 90)
  ) {
    errors.push("Latitude must be between -90 and 90.");
  }
  if (
    hasLongitude &&
    (!Number.isFinite(values.longitude) ||
      values.longitude! < -180 ||
      values.longitude! > 180)
  ) {
    errors.push("Longitude must be between -180 and 180.");
  }

  return errors;
}

export function validateFlatmateInput(values: FlatmateFormValues): string[] {
  const errors: string[] = [];

  if (values.title.trim().length < 3) {
    errors.push("Profile headline must be at least 3 characters.");
  }

  if (!values.location.trim() || !(AREA_NAMES as readonly string[]).includes(values.location)) {
    errors.push("Choose a Pokhara area.");
  }

  if (values.age != null && (values.age < 18 || values.age > 90)) {
    errors.push("Age must be between 18 and 90.");
  }

  if (
    values.budget_npr != null &&
    (!Number.isFinite(values.budget_npr) ||
      !Number.isInteger(values.budget_npr) ||
      values.budget_npr <= 0)
  ) {
    errors.push("Monthly budget must be a whole number greater than 0.");
  }

  if (
    values.max_occupants != null &&
    (!Number.isFinite(values.max_occupants) ||
      !Number.isInteger(values.max_occupants) ||
      values.max_occupants <= 0)
  ) {
    errors.push("Maximum occupants must be a whole number greater than 0.");
  }

  if (values.tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    errors.push(`Each tag must be ${MAX_TAG_LENGTH} characters or fewer.`);
  }

  if (values.bio.length > 800) {
    errors.push("Bio must be 800 characters or fewer.");
  }

  return errors;
}
