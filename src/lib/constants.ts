import type {
  FlatOwnership,
  ListingType,
  OccupationType,
} from "@/lib/types";

export const POKHARA_AREAS = [
  { name: "Lakeside", lat: 28.2096, lng: 83.9556 },
  { name: "Mahendrapool", lat: 28.2096, lng: 83.9856 },
  { name: "New Road", lat: 28.212, lng: 83.986 },
  { name: "Srijana Chowk", lat: 28.209, lng: 83.98 },
  { name: "Bagar", lat: 28.216, lng: 83.98 },
  { name: "Damside", lat: 28.206, lng: 83.97 },
  { name: "Birauta", lat: 28.2, lng: 83.97 },
  { name: "Chipledhunga", lat: 28.213, lng: 83.982 },
  { name: "Malepatan", lat: 28.22, lng: 83.975 },
  { name: "Matepani", lat: 28.225, lng: 83.98 },
  { name: "Lamachaur", lat: 28.23, lng: 83.97 },
  { name: "Prithvi Chowk", lat: 28.207, lng: 83.99 },
] as const;

export const AREA_NAMES = POKHARA_AREAS.map((area) => area.name);

export const POKHARA_CENTER = { lat: 28.2096, lng: 83.9856 };

export const LISTING_TYPES: ListingType[] = ["room", "flat", "shared_room"];

export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  room: "Room",
  flat: "Flat",
  shared_room: "Shared Room",
};

export const OCCUPATION_LABELS: Record<OccupationType, string> = {
  student: "Student",
  working_professional: "Working Professional",
  other: "Other",
};

export const OCCUPATION_OPTIONS: {
  value: string;
  label: string;
  type: OccupationType;
  tag?: string;
}[] = [
  { value: "student", label: "Student", type: "student" },
  {
    value: "working_professional",
    label: "Working Professional",
    type: "working_professional",
  },
  {
    value: "other:remote",
    label: "Remote / Freelancer",
    type: "other",
    tag: "Remote / Freelancer",
  },
  {
    value: "other:hospitality",
    label: "Hospitality / Tourism",
    type: "other",
    tag: "Hospitality / Tourism",
  },
  { value: "other", label: "Other", type: "other" },
];

export const FLAT_OWNERSHIP_LABELS: Record<FlatOwnership, string> = {
  own: "Own Flat",
  rented: "Rented Flat",
};

export const PRICE_RANGES = [
  { value: "any", label: "Any Price" },
  { value: "under-10000", label: "Under NPR 10,000" },
  { value: "10000-20000", label: "NPR 10,000–20,000" },
  { value: "above-20000", label: "Above NPR 20,000" },
] as const;

export const BUDGET_RANGES = [
  { value: "any", label: "Any Budget" },
  { value: "up-to-9000", label: "Up to NPR 9,000" },
  { value: "up-to-12000", label: "Up to NPR 12,000" },
  { value: "above-12000", label: "Above NPR 12,000" },
] as const;

export const TAG_PRESETS = [
  "smoker",
  "non-smoker",
  "drinks",
  "night owl",
  "early riser",
  "vegetarian",
  "pets OK",
  "quiet",
  "social",
  "works from home",
  "student",
  "working professional",
] as const;

export const FOOD_HABITS = [
  "Vegetarian",
  "Non-vegetarian",
  "Eggetarian",
  "Vegan",
  "Any",
] as const;

export const AVATAR_COLORS = [
  "bg-teal-700",
  "bg-sky-700",
  "bg-slate-800",
  "bg-cyan-700",
  "bg-slate-600",
] as const;

export const DEMO_USER_NONE = "none";
export const DEMO_USER_STORAGE_KEY = "demo_user_id";
export const DEMO_USER_CHANGED_EVENT = "demo-user-changed";
export const REQUESTS_CHANGED_EVENT = "contact-requests-changed";

export const LISTINGS_PAGE_SIZE = 12;

export const MAX_LISTING_PHOTOS = 5;
export const MAX_PHOTO_MB = 2;
export const MAX_CUSTOM_TAGS = 8;
export const MAX_TAG_LENGTH = 20;
