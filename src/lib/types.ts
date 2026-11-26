export type UserRole = "owner" | "user";
export type ListingType = "room" | "flat" | "shared_room";
export type OccupationType = "student" | "working_professional" | "other";
export type FlatOwnership = "own" | "rented";
export type ContactRequestStatus = "pending" | "accepted" | "rejected";
export type ContactRequestTargetType = "listing" | "flatmate";

export type DemoUser = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  photo_url: string | null;
  role: UserRole;
};

export type Listing = {
  id: string;
  created_at: string;
  user_id: string;
  title: string;
  description: string | null;
  listing_type: ListingType;
  location: string;
  price_npr: number;
  latitude: number | null;
  longitude: number | null;
  image_urls: string[];
  is_booked: boolean;
};

export type FlatmateRequirement = {
  id: string;
  created_at: string;
  user_id: string;
  title: string;
  bio: string | null;
  age: number | null;
  occupation_type: OccupationType | null;
  location: string;
  budget_npr: number | null;
  flat_ownership: FlatOwnership | null;
  available_from: string | null;
  max_occupants: number | null;
  smoking_allowed: boolean | null;
  drinking_allowed: boolean | null;
  late_night: boolean | null;
  language: string | null;
  food_habits: string | null;
  gender: string | null;
  preferred_flatmate_gender: string | null;
  religion: string | null;
  tags: string[];
};

export type ContactRequest = {
  id: string;
  created_at: string;
  requester_id: string;
  owner_id: string;
  target_type: ContactRequestTargetType;
  target_id: string;
  message: string | null;
  status: ContactRequestStatus;
};

export type ListingWithOwner = Listing & {
  owner: DemoUser | null;
};

export type FlatmateWithOwner = FlatmateRequirement & {
  owner: DemoUser | null;
};

export type ContactRequestWithDetails = ContactRequest & {
  requester: DemoUser | null;
  owner: DemoUser | null;
  targetTitle: string;
  targetHref: string;
  targetOwnerId: string | null;
  targetIsBooked: boolean;
};

export type ListingInput = {
  user_id: string;
  title: string;
  description: string | null;
  listing_type: ListingType;
  location: string;
  price_npr: number;
  latitude: number | null;
  longitude: number | null;
  image_urls: string[];
};

export type FlatmateInput = {
  user_id: string;
  title: string;
  bio: string | null;
  age: number | null;
  occupation_type: OccupationType | null;
  location: string;
  budget_npr: number | null;
  flat_ownership: FlatOwnership | null;
  available_from: string | null;
  max_occupants: number | null;
  smoking_allowed: boolean;
  drinking_allowed: boolean;
  late_night: boolean;
  language: string | null;
  food_habits: string | null;
  gender: string | null;
  preferred_flatmate_gender: string | null;
  religion: string | null;
  tags: string[];
};
