"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock3,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AvatarBadge } from "@/components/avatar-badge";
import { useUser } from "@/components/providers/user-provider";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { REQUESTS_CHANGED_EVENT } from "@/lib/constants";
import {
  fetchContactRequestsForUser,
  respondToContactRequest,
  sendContactRequest,
} from "@/lib/data";
import { formatDate, roleLabel } from "@/lib/format";
import {
  canRespondToRequest,
  canSendContactRequest,
  canViewContactDetails,
} from "@/lib/request-rules";
import type { ContactRequestWithDetails, DemoUser } from "@/lib/types";
import { useAsyncData } from "@/lib/use-async-data";

type ContactPanelProps = {
  targetType: "listing" | "flatmate";
  targetId: string;
  owner: DemoUser | null;
  isBooked?: boolean;
  onChanged?: () => void;
};

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Phone;
  label: string;
  value: string | null;
  href?: string;
}) {
  if (!value) {
    return (
      <div className="flex items-center gap-2.5 text-sm text-slate-500">
        <Icon className="h-4 w-4 text-slate-400" />
        <span>{label} not provided</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      className="flex items-center gap-2.5 text-sm text-slate-700 transition-colors hover:text-teal-700"
    >
      <Icon className="h-4 w-4 text-teal-700" />
      <span className="font-medium">{value}</span>
    </a>
  );
}

export function ContactPanel({
  targetType,
  targetId,
  owner,
  isBooked = false,
  onChanged,
}: ContactPanelProps) {
  const { currentUser, seeker, setCurrentUserId, loading: userLoading } = useUser();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);

  const { data, loading, reload } = useAsyncData<ContactRequestWithDetails[]>(
    async () => {
      if (!currentUser) return [];
      const all = await fetchContactRequestsForUser(currentUser.id);
      return all.filter(
        (request) =>
          request.target_type === targetType && request.target_id === targetId
      );
    },
    [currentUser?.id, targetType, targetId]
  );

  if (userLoading || loading) {
    return (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
        <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
        <div className="mt-3 h-4 w-32 animate-pulse rounded bg-slate-100" />
        <div className="mt-2 h-3 w-48 animate-pulse rounded bg-slate-100" />
        <div className="mt-5 h-24 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="font-heading text-sm font-semibold text-slate-900">
              Contact details are private
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Choose a demo user to send a request.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {seeker ? (
            <Button
              size="sm"
              className="rounded-xl"
              onClick={() => setCurrentUserId(seeker.id)}
            >
              Use {seeker.name}
            </Button>
          ) : null}
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse
          </Link>
        </div>
      </div>
    );
  }

  if (!owner) {
    return (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 text-sm text-slate-500">
        The poster is no longer available.
      </div>
    );
  }

  const requests = data ?? [];
  const sentRequests = requests
    .filter((request) => request.requester_id === currentUser.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const latestSent = sentRequests[0] ?? null;
  const accepted = requests.find(
    (request) =>
      request.status === "accepted" &&
      (request.requester_id === currentUser.id ||
        request.owner_id === currentUser.id)
  );
  const incomingRequests = requests
    .filter((request) => request.owner_id === currentUser.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const incomingPending = incomingRequests.filter(
    (request) => request.status === "pending"
  );
  const isAuthor = currentUser.id === owner.id;
  const isBlockedOwnerRole =
    targetType === "listing" && currentUser.role === "owner";
  const unlocked =
    accepted != null &&
    canViewContactDetails({ request: accepted, viewerId: currentUser.id });

  const counterpart: DemoUser | null = (() => {
    if (!accepted) return null;
    if (accepted.requester_id === currentUser.id) return owner;
    return accepted.requester;
  })();

  const check = canSendContactRequest({
    currentUser,
    targetOwnerId: owner.id,
    targetId,
    targetType,
    existingRequests: sentRequests,
  });
  const checkReason = "reason" in check ? check.reason : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser || !owner) return;
    if (!check.allowed) {
      toast.error(checkReason ?? "You cannot send a contact request.");
      return;
    }

    setSubmitting(true);
    try {
      await sendContactRequest({
        requester_id: currentUser.id,
        owner_id: owner.id,
        target_type: targetType,
        target_id: targetId,
        message: message.trim() || null,
      });
      setMessage("");
      toast.success("Contact request sent");
      reload();
      onChanged?.();
      window.dispatchEvent(new Event(REQUESTS_CHANGED_EVENT));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send the request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRespond(
    requestId: string,
    status: "accepted" | "rejected"
  ) {
    setRespondingId(requestId);
    try {
      await respondToContactRequest(requestId, status);
      toast.success(
        status === "accepted" ? "Contact request accepted" : "Contact request rejected"
      );
      reload();
      onChanged?.();
      window.dispatchEvent(new Event(REQUESTS_CHANGED_EVENT));
    } catch (respondError) {
      toast.error(
        respondError instanceof Error
          ? respondError.message
          : "Could not update the request."
      );
    } finally {
      setRespondingId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
      <div className="flex items-start gap-3">
        <AvatarBadge name={owner.name} photoUrl={owner.photo_url} size="md" />
        <div className="min-w-0">
          <p className="font-heading text-sm font-semibold text-slate-900">
            {owner.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {roleLabel(owner.role)}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        {isAuthor ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              You own this post
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Your contact details are shown below only to you. Requests from
              other members appear in your dashboard.
            </p>
            <div className="space-y-2 rounded-xl border border-teal-200/80 bg-teal-50 p-3.5">
              <ContactRow
                icon={Phone}
                label="Phone"
                value={owner.phone}
                href={owner.phone ? `tel:${owner.phone}` : undefined}
              />
              <ContactRow
                icon={Mail}
                label="Email"
                value={owner.email}
                href={`mailto:${owner.email}`}
              />
            </div>
            {incomingRequests.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Requests ({incomingRequests.length})
                  </p>
                  <Link
                    href="/dashboard"
                    className="text-xs font-medium text-teal-700 hover:underline"
                  >
                    Dashboard
                  </Link>
                </div>
                <ul className="space-y-2.5">
                  {incomingRequests.map((request) => {
                    const canRespond = canRespondToRequest({
                      request,
                      viewerId: currentUser.id,
                    });
                    const showRequesterContact = canViewContactDetails({
                      request,
                      viewerId: currentUser.id,
                    });
                    const isBusy = respondingId === request.id;

                    return (
                      <li
                        key={request.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {request.requester?.name ?? "User"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatDate(request.created_at)}
                            </p>
                          </div>
                          <StatusBadge kind={request.status} />
                        </div>

                        {request.message ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            “{request.message}”
                          </p>
                        ) : null}

                        {showRequesterContact && request.requester ? (
                          <div className="mt-2 space-y-1 border-t border-slate-200/80 pt-2">
                            <ContactRow
                              icon={Phone}
                              label="Phone"
                              value={request.requester.phone}
                              href={
                                request.requester.phone
                                  ? `tel:${request.requester.phone}`
                                  : undefined
                              }
                            />
                            <ContactRow
                              icon={Mail}
                              label="Email"
                              value={request.requester.email}
                              href={`mailto:${request.requester.email}`}
                            />
                          </div>
                        ) : null}

                        {canRespond ? (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleRespond(request.id, "accepted")}
                              className="h-7 rounded-lg bg-teal-700 px-2.5 text-xs text-white hover:bg-teal-800"
                            >
                              <Check className="h-3 w-3" />
                              Accept
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => handleRespond(request.id, "rejected")}
                              className="h-7 rounded-lg px-2.5 text-xs"
                            >
                              <X className="h-3 w-3" />
                              Reject
                            </Button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No contact requests received for this post yet.
              </p>
            )}
            {incomingPending.length > 0 ? (
              <p className="text-[11px] text-amber-700">
                {incomingPending.length} pending request
                {incomingPending.length === 1 ? "" : "s"} awaiting your response.
              </p>
            ) : null}
          </div>
        ) : unlocked && counterpart ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Contact unlocked
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Your request was accepted. Reach out directly.
            </p>
            <div className="space-y-2 rounded-xl border border-teal-200/80 bg-teal-50 p-3.5">
              <ContactRow
                icon={Phone}
                label="Phone"
                value={counterpart.phone}
                href={counterpart.phone ? `tel:${counterpart.phone}` : undefined}
              />
              <ContactRow
                icon={Mail}
                label="Email"
                value={counterpart.email}
                href={`mailto:${counterpart.email}`}
              />
            </div>
          </div>
        ) : isBlockedOwnerRole ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <Lock className="h-4 w-4 text-slate-500" />
              Owners do not send requests
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              House owners publish listings and respond to incoming requests.
              Switch to a seeker account to contact a poster.
            </p>
            {seeker ? (
              <Button
                type="button"
                size="sm"
                className="rounded-xl"
                onClick={() => setCurrentUserId(seeker.id)}
              >
                Switch to {seeker.name}
              </Button>
            ) : null}
          </div>
        ) : latestSent?.status === "pending" ? (
          <div className="space-y-3">
            <StatusBadge kind="pending">
              <Clock3 className="mr-1 h-3 w-3" />
              Request pending
            </StatusBadge>
            <p className="text-xs leading-relaxed text-slate-500">
              {owner.name} will see your request in their dashboard. Phone and
              email stay hidden until they accept.
            </p>
            {latestSent.message ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                “{latestSent.message}”
              </p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {latestSent?.status === "rejected" ? (
              <div className="space-y-2">
                <StatusBadge kind="rejected">
                  <XCircle className="mr-1 h-3 w-3" />
                  Request rejected
                </StatusBadge>
                <p className="text-xs leading-relaxed text-slate-500">
                  You can send a new request if your plans have changed.
                </p>
              </div>
            ) : null}

            {isBooked ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                This listing is marked as booked. Contact requests are closed.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message" className="text-xs text-slate-600">
                    Message (optional)
                  </Label>
                  <Textarea
                    id="contact-message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder={`Hi ${owner.name.split(" ")[0]}, I'm interested…`}
                    maxLength={500}
                    className="min-h-20 rounded-xl border-slate-200 text-sm"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submitting || !check.allowed}
                  className="h-10 w-full rounded-xl bg-teal-700 hover:bg-teal-800"
                >
                  {submitting
                    ? "Sending…"
                    : targetType === "flatmate"
                      ? "Send Stay Request"
                      : "Send Contact Request"}
                </Button>
                {checkReason ? (
                  <p className="text-[11px] leading-relaxed text-rose-600">
                    {checkReason}
                  </p>
                ) : null}
              </form>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <p className="text-[11px] leading-relaxed text-slate-500">
            Phone and email stay hidden until a contact request is accepted.
            Flatmate never shows them on public cards.
          </p>
        </div>
      </div>

      {accepted ? (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-teal-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Accepted {formatDate(accepted.created_at)}
        </p>
      ) : null}
    </div>
  );
}
