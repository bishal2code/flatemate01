import Link from "next/link";
import { ArrowUpRight, Clock3, Lock, MapPin, ShieldCheck } from "lucide-react";
import { AvatarBadge } from "@/components/avatar-badge";
import { StatusBadge } from "@/components/status-badge";
import {
  formatNpr,
  occupationLabel,
  visibleTags,
} from "@/lib/format";
import type {
  ContactRequestStatus,
  FlatmateWithOwner,
} from "@/lib/types";

export function FlatmateCard({
  profile,
  requestStatus,
  isOwner = false,
}: {
  profile: FlatmateWithOwner;
  requestStatus?: ContactRequestStatus | null;
  isOwner?: boolean;
}) {
  const name = profile.owner?.name ?? "RoomFinder member";
  const tags = visibleTags(profile.tags);
  const shownTags = tags.slice(0, 4);
  const extraTags = tags.length - shownTags.length;
  const contactLabel = isOwner
    ? "Your profile"
    : requestStatus === "accepted"
      ? "Contact unlocked"
      : requestStatus === "pending"
        ? "Requested"
        : "Contact hidden";
  const ContactIcon =
    requestStatus === "accepted" ? ShieldCheck : requestStatus === "pending" ? Clock3 : Lock;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
      <div className="flex items-start gap-3">
        <AvatarBadge name={name} photoUrl={profile.owner?.photo_url} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-heading text-[15px] font-semibold text-slate-900">
            <Link href={`/flatmates/${profile.id}`} className="hover:text-teal-700">
              {name}
              {profile.age ? (
                <span className="font-sans text-sm font-normal text-slate-500">
                  , {profile.age}
                </span>
              ) : null}
            </Link>
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
            <span>{occupationLabel(profile.occupation_type, profile.tags)}</span>
            {profile.flat_ownership ? (
              <>
                <span className="text-slate-300">·</span>
                <StatusBadge
                  kind={profile.flat_ownership}
                  className="px-1.5 py-0 text-[10px]"
                />
              </>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{profile.location}</span>
        </span>
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-700">
          {formatNpr(profile.budget_npr)}/mo
        </span>
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
        {profile.bio || "Looking for a compatible flatmate in Pokhara."}
      </p>

      {shownTags.length > 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          {shownTags.join(" · ")}
          {extraTags > 0 ? ` · +${extraTags}` : ""}
        </p>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
          <ContactIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{contactLabel}</span>
        </span>
        <Link
          href={`/flatmates/${profile.id}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          {requestStatus ? "View Status" : "View Profile"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
