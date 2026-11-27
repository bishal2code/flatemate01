import type {
  ContactRequest,
  ContactRequestTargetType,
  DemoUser,
} from "@/lib/types";

export type RequestCheck =
  | { allowed: true }
  | { allowed: false; reason: string };

type ExistingRequest = Pick<
  ContactRequest,
  "requester_id" | "target_id" | "status"
>;

type RequestStatusInfo = Pick<
  ContactRequest,
  "requester_id" | "owner_id" | "status"
>;

export function canSendContactRequest({
  currentUser,
  targetOwnerId,
  targetId,
  targetType = "listing",
  existingRequests,
}: {
  currentUser: DemoUser;
  targetOwnerId: string;
  targetId: string;
  targetType?: ContactRequestTargetType;
  existingRequests: ExistingRequest[];
}): RequestCheck {
  if (currentUser.id === targetOwnerId) {
    return {
      allowed: false,
      reason: "You cannot send a contact request to your own post.",
    };
  }

  if (targetType === "listing" && currentUser.role === "owner") {
    return {
      allowed: false,
      reason: "Owners cannot send contact requests.",
    };
  }

  const hasPendingRequest = existingRequests.some(
    (request) =>
      request.requester_id === currentUser.id &&
      request.target_id === targetId &&
      request.status === "pending"
  );

  if (hasPendingRequest) {
    return {
      allowed: false,
      reason: "You already have a pending contact request for this post.",
    };
  }

  return { allowed: true };
}

export function canViewContactDetails({
  request,
  viewerId,
}: {
  request: RequestStatusInfo;
  viewerId: string;
}): boolean {
  if (request.status !== "accepted") return false;
  return request.requester_id === viewerId || request.owner_id === viewerId;
}

export function canRespondToRequest({
  request,
  viewerId,
}: {
  request: Pick<ContactRequest, "owner_id" | "status">;
  viewerId: string;
}): boolean {
  return request.owner_id === viewerId && request.status === "pending";
}
