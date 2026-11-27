"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  RefreshCw,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AvatarBadge } from "@/components/avatar-badge";
import { ContactPanel } from "@/components/contact-panel";
import { EmptyState } from "@/components/empty-state";
import { useUser } from "@/components/providers/user-provider";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteFlatmate, fetchFlatmate } from "@/lib/data";
import {
  formatDate,
  formatNpr,
  occupationLabel,
  visibleTags,
} from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

interface Props {
  id: string;
}

export default function FlatmateDetailClient({ id }: Props) {
  const router = useRouter();
  const { currentUser } = useUser();
  const {
    data: profile,
    loading,
    error,
    reload,
  } = useAsyncData(() => fetchFlatmate(id), [id]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="h-52 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={RefreshCw}
          title="Could not load this flatmate profile"
          description={error}
          action={
            <Button onClick={reload} className="h-9 rounded-xl px-3">
              <RefreshCw className="h-4 w-4" />
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={UserRound}
          title="Flatmate profile not found"
          description="This profile may have been removed, or the link is incorrect."
          action={
            <Link
              href="/flatmates"
              className="inline-flex h-9 items-center rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
            >
              Back to Flatmates
            </Link>
          }
        />
      </div>
    );
  }

  const isAuthor = currentUser?.id === profile.user_id;
  const ownerName = profile.owner?.name ?? "Flatmate member";
  const tags = visibleTags(profile.tags);

  const detailItems: { label: string; value: string }[] = [
    ...(profile.available_from
      ? [{ label: "Available from", value: formatDate(profile.available_from) }]
      : []),
    ...(profile.max_occupants != null
      ? [{ label: "Max occupants", value: String(profile.max_occupants) }]
      : []),
    ...(profile.language ? [{ label: "Language", value: profile.language }] : []),
    ...(profile.food_habits
      ? [{ label: "Food habits", value: profile.food_habits }]
      : []),
    ...(profile.gender ? [{ label: "Gender", value: profile.gender }] : []),
    ...(profile.preferred_flatmate_gender
      ? [
          {
            label: "Preferred flatmate gender",
            value: profile.preferred_flatmate_gender,
          },
        ]
      : []),
    ...(profile.religion ? [{ label: "Religion", value: profile.religion }] : []),
  ];

  async function handleDelete() {
    if (!profile) return;
    setDeleting(true);
    try {
      await deleteFlatmate(profile.id);
      toast.success("Flatmate profile deleted");
      router.push("/flatmates");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the flatmate profile."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/flatmates"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Flatmates
        </Link>

        {isAuthor ? (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/flatmates/${profile.id}/edit`}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Link>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              disabled={deleting}
              className="rounded-xl"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <AvatarBadge
                  name={ownerName}
                  photoUrl={profile.owner?.photo_url}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-heading text-2xl font-bold text-slate-900">
                      {profile.title}
                    </h1>
                    {profile.flat_ownership ? (
                      <StatusBadge kind={profile.flat_ownership} />
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {ownerName}
                    {profile.age != null ? `, ${profile.age}` : ""} ·{" "}
                    {occupationLabel(profile.occupation_type, profile.tags)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {profile.location}
                    </span>
                    {profile.available_from ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        From {formatDate(profile.available_from)}
                      </span>
                    ) : null}
                    {profile.max_occupants != null ? (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        Up to {profile.max_occupants} occupants
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {profile.budget_npr != null ? (
                <div className="rounded-xl bg-slate-50 px-3.5 py-2 text-right">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Budget
                  </p>
                  <p className="font-mono text-base font-semibold text-slate-900">
                    {formatNpr(profile.budget_npr)}
                    <span className="text-xs font-normal text-slate-500">/mo</span>
                  </p>
                </div>
              ) : null}
            </div>

            {profile.bio ? (
              <div className="mt-5 border-t border-slate-100 pt-5">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  About
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {profile.bio}
                </p>
              </div>
            ) : null}

            <div className="mt-5 border-t border-slate-100 pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Lifestyle & Habits
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={profile.smoking_allowed ? "secondary" : "outline"}>
                  {profile.smoking_allowed ? "Smoking ok" : "Non-smoking"}
                </Badge>
                <Badge variant={profile.drinking_allowed ? "secondary" : "outline"}>
                  {profile.drinking_allowed ? "Drinking ok" : "No drinking"}
                </Badge>
                <Badge variant={profile.late_night ? "secondary" : "outline"}>
                  {profile.late_night ? "Night owl friendly" : "Early sleeper"}
                </Badge>
              </div>

              {detailItems.length > 0 ? (
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {detailItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-slate-800">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>

            {tags.length > 0 ? (
              <div className="mt-5 border-t border-slate-100 pt-5">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Tags
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div>
          <ContactPanel
            targetType="flatmate"
            targetId={profile.id}
            owner={profile.owner}
            onChanged={reload}
          />
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete flatmate profile</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this flatmate profile? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
