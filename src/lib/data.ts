import { getSupabaseClient } from "@/lib/supabase";
import type {
  ContactRequest,
  ContactRequestStatus,
  ContactRequestWithDetails,
  DemoUser,
  FlatmateInput,
  FlatmateRequirement,
  FlatmateWithOwner,
  Listing,
  ListingInput,
  ListingWithOwner,
} from "@/lib/types";

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function fail(message: string): never {
  throw new Error(message);
}

export async function fetchUsers(): Promise<DemoUser[]> {
  const { data, error } = await getSupabaseClient()
    .from("users")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) fail(error.message);
  return (data ?? []) as DemoUser[];
}

export async function fetchUsersByIds(ids: string[]): Promise<DemoUser[]> {
  const uniqueIds = unique(ids);
  if (uniqueIds.length === 0) return [];

  const { data, error } = await getSupabaseClient()
    .from("users")
    .select("*")
    .in("id", uniqueIds);

  if (error) fail(error.message);
  return (data ?? []) as DemoUser[];
}

export async function fetchListings(): Promise<ListingWithOwner[]> {
  const { data, error } = await getSupabaseClient()
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) fail(error.message);

  const listings = (data ?? []) as Listing[];
  const owners = await fetchUsersByIds(listings.map((listing) => listing.user_id));
  const ownerMap = new Map(owners.map((owner) => [owner.id, owner]));

  return listings.map((listing) => ({
    ...listing,
    owner: ownerMap.get(listing.user_id) ?? null,
  }));
}

export async function fetchListing(id: string): Promise<ListingWithOwner | null> {
  const { data, error } = await getSupabaseClient()
    .from("listings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) fail(error.message);
  if (!data) return null;

  const listing = data as Listing;
  const [owner] = await fetchUsersByIds([listing.user_id]);
  return { ...listing, owner: owner ?? null };
}

export async function fetchListingsForUser(userId: string): Promise<Listing[]> {
  const { data, error } = await getSupabaseClient()
    .from("listings")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) fail(error.message);
  return (data ?? []) as Listing[];
}

export async function createListing(input: ListingInput): Promise<Listing> {
  const { data, error } = await getSupabaseClient()
    .from("listings")
    .insert(input)
    .select("*")
    .single();

  if (error) fail(error.message);
  return data as Listing;
}

export async function updateListing(
  id: string,
  input: Omit<ListingInput, "user_id">
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("listings")
    .update(input)
    .eq("id", id);

  if (error) fail(error.message);
}

export async function deleteListing(id: string): Promise<void> {
  const { error } = await getSupabaseClient().from("listings").delete().eq("id", id);
  if (error) fail(error.message);
}

export async function setListingBooked(id: string, isBooked: boolean): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("listings")
    .update({ is_booked: isBooked })
    .eq("id", id);

  if (error) fail(error.message);
}

export async function fetchFlatmates(): Promise<FlatmateWithOwner[]> {
  const { data, error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) fail(error.message);

  const profiles = (data ?? []) as FlatmateRequirement[];
  const owners = await fetchUsersByIds(profiles.map((profile) => profile.user_id));
  const ownerMap = new Map(owners.map((owner) => [owner.id, owner]));

  return profiles.map((profile) => ({
    ...profile,
    owner: ownerMap.get(profile.user_id) ?? null,
  }));
}

export async function fetchFlatmate(
  id: string
): Promise<FlatmateWithOwner | null> {
  const { data, error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) fail(error.message);
  if (!data) return null;

  const profile = data as FlatmateRequirement;
  const [owner] = await fetchUsersByIds([profile.user_id]);
  return { ...profile, owner: owner ?? null };
}

export async function fetchFlatmatesForUser(
  userId: string
): Promise<FlatmateRequirement[]> {
  const { data, error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) fail(error.message);
  return (data ?? []) as FlatmateRequirement[];
}

export async function createFlatmate(
  input: FlatmateInput
): Promise<FlatmateRequirement> {
  const { data, error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .insert(input)
    .select("*")
    .single();

  if (error) fail(error.message);
  return data as FlatmateRequirement;
}

export async function updateFlatmate(
  id: string,
  input: Omit<FlatmateInput, "user_id">
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .update(input)
    .eq("id", id);

  if (error) fail(error.message);
}

export async function deleteFlatmate(id: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("flatmate_requirements")
    .delete()
    .eq("id", id);

  if (error) fail(error.message);
}

export async function fetchRequestsForTarget(
  targetType: "listing" | "flatmate",
  targetId: string
): Promise<ContactRequest[]> {
  const { data, error } = await getSupabaseClient()
    .from("contact_requests")
    .select("*")
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .order("created_at", { ascending: false });

  if (error) fail(error.message);
  return (data ?? []) as ContactRequest[];
}

export async function fetchContactRequestsForUser(
  userId: string
): Promise<ContactRequestWithDetails[]> {
  const { data, error } = await getSupabaseClient()
    .from("contact_requests")
    .select("*")
    .or(`requester_id.eq.${userId},owner_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) fail(error.message);

  const requests = (data ?? []) as ContactRequest[];
  if (requests.length === 0) return [];

  const userIds = unique(
    requests.flatMap((request) => [request.requester_id, request.owner_id])
  );
  const listingIds = unique(
    requests
      .filter((request) => request.target_type === "listing")
      .map((request) => request.target_id)
  );
  const flatmateIds = unique(
    requests
      .filter((request) => request.target_type === "flatmate")
      .map((request) => request.target_id)
  );

  const client = getSupabaseClient();
  const [users, listingsResult, flatmatesResult] = await Promise.all([
    fetchUsersByIds(userIds),
    listingIds.length
      ? client
          .from("listings")
          .select("id, user_id, title, is_booked")
          .in("id", listingIds)
      : Promise.resolve({ data: [], error: null }),
    flatmateIds.length
      ? client
          .from("flatmate_requirements")
          .select("id, user_id, title")
          .in("id", flatmateIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (listingsResult.error) fail(listingsResult.error.message);
  if (flatmatesResult.error) fail(flatmatesResult.error.message);

  const userMap = new Map(users.map((user) => [user.id, user]));
  const listingMap = new Map(
    ((listingsResult.data ?? []) as Pick<
      Listing,
      "id" | "user_id" | "title" | "is_booked"
    >[]).map((listing) => [listing.id, listing])
  );
  const flatmateMap = new Map(
    ((flatmatesResult.data ?? []) as Pick<
      FlatmateRequirement,
      "id" | "user_id" | "title"
    >[]).map((profile) => [profile.id, profile])
  );

  return requests.map((request) => {
    const isListing = request.target_type === "listing";
    const listing = isListing ? listingMap.get(request.target_id) : undefined;
    const flatmate = isListing ? undefined : flatmateMap.get(request.target_id);

    return {
      ...request,
      requester: userMap.get(request.requester_id) ?? null,
      owner: userMap.get(request.owner_id) ?? null,
      targetTitle:
        listing?.title ?? flatmate?.title ?? "Post no longer available",
      targetHref: isListing
        ? `/listings/${request.target_id}`
        : `/flatmates/${request.target_id}`,
      targetOwnerId: listing?.user_id ?? flatmate?.user_id ?? null,
      targetIsBooked: listing?.is_booked ?? false,
    };
  });
}

export async function fetchPendingIncomingCount(userId: string): Promise<number> {
  const { count, error } = await getSupabaseClient()
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", userId)
    .eq("status", "pending");

  if (error) fail(error.message);
  return count ?? 0;
}

export async function sendContactRequest(input: {
  requester_id: string;
  owner_id: string;
  target_type: "listing" | "flatmate";
  target_id: string;
  message: string | null;
}): Promise<void> {
  const { error } = await getSupabaseClient().from("contact_requests").insert({
    ...input,
    status: "pending",
  });

  if (error) fail(error.message);
}

export async function respondToContactRequest(
  id: string,
  status: Extract<ContactRequestStatus, "accepted" | "rejected">
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("contact_requests")
    .update({ status })
    .eq("id", id);

  if (error) fail(error.message);
}

export async function updateUserProfile(
  userId: string,
  input: Pick<DemoUser, "name" | "email" | "phone" | "photo_url">
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("users")
    .update(input)
    .eq("id", userId);

  if (error) fail(error.message);
}
