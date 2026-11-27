import { describe, expect, it } from "vitest";
import {
  canRespondToRequest,
  canSendContactRequest,
  canViewContactDetails,
} from "@/lib/request-rules";
import type { ContactRequest, DemoUser } from "@/lib/types";

const owner: DemoUser = {
  id: "owner-1",
  created_at: "2026-01-01T00:00:00Z",
  name: "Owner",
  email: "owner@example.com",
  phone: "9800000000",
  photo_url: null,
  role: "owner",
};

const seeker: DemoUser = {
  ...owner,
  id: "seeker-1",
  name: "Seeker",
  email: "seeker@example.com",
  phone: "9811111111",
  role: "user",
};

const request = (overrides: Partial<ContactRequest> = {}): ContactRequest => ({
  id: "request-1",
  created_at: "2026-01-01T00:00:00Z",
  requester_id: seeker.id,
  owner_id: owner.id,
  target_type: "listing",
  target_id: "listing-1",
  message: null,
  status: "pending",
  ...overrides,
});

describe("canSendContactRequest", () => {
  it("allows a user to request a post they do not own", () => {
    expect(
      canSendContactRequest({
        currentUser: seeker,
        targetOwnerId: owner.id,
        targetId: "listing-1",
        existingRequests: [],
      })
    ).toEqual({ allowed: true });
  });

  it("blocks self-requests", () => {
    expect(
      canSendContactRequest({
        currentUser: owner,
        targetOwnerId: owner.id,
        targetId: "listing-1",
        existingRequests: [],
      })
    ).toEqual({
      allowed: false,
      reason: "You cannot send a contact request to your own post.",
    });
  });

  it("blocks owners from sending requests", () => {
    expect(
      canSendContactRequest({
        currentUser: owner,
        targetOwnerId: "someone-else",
        targetId: "listing-1",
        existingRequests: [],
      })
    ).toEqual({
      allowed: false,
      reason: "Owners cannot send contact requests.",
    });
  });

  it("allows owners to send stay requests on flatmate profiles", () => {
    expect(
      canSendContactRequest({
        currentUser: owner,
        targetOwnerId: "someone-else",
        targetId: "flatmate-1",
        targetType: "flatmate",
        existingRequests: [],
      })
    ).toEqual({ allowed: true });
  });

  it("blocks a second pending request for the same post", () => {
    expect(
      canSendContactRequest({
        currentUser: seeker,
        targetOwnerId: owner.id,
        targetId: "listing-1",
        existingRequests: [request()],
      })
    ).toEqual({
      allowed: false,
      reason: "You already have a pending contact request for this post.",
    });
  });

  it("allows a new request when the previous one was rejected", () => {
    expect(
      canSendContactRequest({
        currentUser: seeker,
        targetOwnerId: owner.id,
        targetId: "listing-1",
        existingRequests: [request({ status: "rejected" })],
      })
    ).toEqual({ allowed: true });
  });
});

describe("canViewContactDetails", () => {
  it("hides contact details while the request is pending", () => {
    expect(
      canViewContactDetails({ request: request(), viewerId: seeker.id })
    ).toBe(false);
  });

  it("hides contact details after rejection", () => {
    expect(
      canViewContactDetails({
        request: request({ status: "rejected" }),
        viewerId: seeker.id,
      })
    ).toBe(false);
  });

  it("shows contact details to the requester after acceptance", () => {
    expect(
      canViewContactDetails({
        request: request({ status: "accepted" }),
        viewerId: seeker.id,
      })
    ).toBe(true);
  });

  it("shows contact details to the owner after acceptance", () => {
    expect(
      canViewContactDetails({
        request: request({ status: "accepted" }),
        viewerId: owner.id,
      })
    ).toBe(true);
  });

  it("does not show contact details to an unrelated user", () => {
    expect(
      canViewContactDetails({
        request: request({ status: "accepted" }),
        viewerId: "someone-else",
      })
    ).toBe(false);
  });
});

describe("canRespondToRequest", () => {
  it("allows only the owner to respond to a pending request", () => {
    expect(
      canRespondToRequest({ request: request(), viewerId: owner.id })
    ).toBe(true);
    expect(
      canRespondToRequest({ request: request(), viewerId: seeker.id })
    ).toBe(false);
  });

  it("blocks responding to an already handled request", () => {
    expect(
      canRespondToRequest({
        request: request({ status: "accepted" }),
        viewerId: owner.id,
      })
    ).toBe(false);
  });
});
