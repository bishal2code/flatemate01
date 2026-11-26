"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircle, RefreshCw, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/components/providers/user-provider";

export function NoDemoUser({
  title = "No demo user selected",
  description = "Choose one of the seeded demo accounts to continue.",
}: {
  title?: string;
  description?: string;
}) {
  const { users, seeker, owner, loading, error, refresh, setCurrentUserId } =
    useUser();

  if (loading) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white p-8">
        <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl bg-slate-100" />
        <div className="mx-auto mt-4 h-4 w-40 animate-pulse rounded bg-slate-100" />
        <div className="mx-auto mt-2 h-3 w-64 animate-pulse rounded bg-slate-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-heading text-lg font-semibold text-slate-900">
          Could not load demo users
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{error}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={refresh} className="h-9 rounded-xl px-3">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse
          </Link>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
          <UserRound className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-heading text-lg font-semibold text-slate-900">
          No demo user found
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          No demo user found, seed the users table
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={refresh} className="h-9 rounded-xl px-3">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700">
        <UserRound className="h-5 w-5" />
      </div>
      <h1 className="mt-4 font-heading text-lg font-semibold text-slate-900">
        {title}
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
        {description}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        {seeker ? (
          <Button
            onClick={() => setCurrentUserId(seeker.id)}
            className="h-9 rounded-xl px-3"
          >
            Use Seeker: {seeker.name}
          </Button>
        ) : null}
        {owner ? (
          <Button
            variant="outline"
            onClick={() => setCurrentUserId(owner.id)}
            className="h-9 rounded-xl px-3"
          >
            Use Owner: {owner.name}
          </Button>
        ) : null}
        <Link
          href="/"
          className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Search className="mr-1.5 h-4 w-4" />
          Browse
        </Link>
      </div>
    </div>
  );
}

export function RequireDemoUser({ children }: { children: ReactNode }) {
  const { currentUser, loading } = useUser();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <NoDemoUser />
      </div>
    );
  }

  return <>{children}</>;
}
