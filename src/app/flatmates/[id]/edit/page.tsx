"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import { RefreshCw, UserRound } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { FlatmateForm } from "@/components/forms/flatmate-form";
import { RequireDemoUser } from "@/components/no-demo-user";
import { useUser } from "@/components/providers/user-provider";
import { Button } from "@/components/ui/button";
import { fetchFlatmate } from "@/lib/data";
import { useAsyncData } from "@/lib/use-async-data";

function EditFlatmateContent() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : (params.id?.[0] ?? "");
  const { currentUser } = useUser();
  const {
    data: profile,
    loading,
    error,
    reload,
  } = useAsyncData(() => fetchFlatmate(id), [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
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
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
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

  if (!currentUser || profile.user_id !== currentUser.id) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={UserRound}
          title="You can only edit your own flatmate profile"
          description="Switch to the account that published this profile to make changes."
          action={
            <Link
              href={`/flatmates/${profile.id}`}
              className="inline-flex h-9 items-center rounded-xl bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800"
            >
              View profile
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <FlatmateForm currentUser={currentUser} profile={profile} />
    </div>
  );
}

export default function EditFlatmatePage() {
  return (
    <RequireDemoUser>
      <Suspense fallback={null}>
        <EditFlatmateContent />
      </Suspense>
    </RequireDemoUser>
  );
}
