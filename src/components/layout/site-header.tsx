"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { DEMO_USER_NONE } from "@/lib/constants";
import { useEffect, useState } from "react";

import { useUser } from "@/components/providers/user-provider";
import { cn } from "cn";
import { formatToday } from "@/lib/format";
import { usePendingCount } from "@/lib/use-pending-count";
import AddMenu from "@/components/header/AddMenu";

const NAV_ITEMS = [
  { href: "/", label: "Browse" },
  { href: "/map", label: "Map" },
  { href: "/flatmates", label: "Flatmates" },
  { href: "/dashboard", label: "Dashboard" },
];

function SiteHeaderInner() {
  const pathname = usePathname();
  const { users, currentUser, seeker, owner, loading, isNoDemoUser, setCurrentUserId } = useUser();
  const pendingCount = usePendingCount();
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(formatToday());
  }, []);

  const switcherValue = isNoDemoUser || !currentUser ? DEMO_USER_NONE : currentUser.id;

  const extraUser =
    currentUser &&
    currentUser.id !== seeker?.id &&
    currentUser.id !== owner?.id
      ? currentUser
      : null;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-6 lg:gap-8">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Flatmate logo"
                className="h-8 w-8 rounded-xl object-contain"
              />
              <span className="font-heading text-[17px] font-semibold tracking-tight text-slate-900">Flatmate</span>
            </Link>
            <nav className="hidden h-16 items-center gap-6 md:flex" aria-label="Main">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex h-16 items-center border-b-2 text-sm font-medium transition-colors",
                      active ? "border-teal-700 text-teal-700" : "border-transparent text-slate-600 hover:text-slate-900"
                    )}
                  >
                    {item.label}
                    {item.href === "/dashboard" && pendingCount > 0 ? (
                      <span className="ml-1.5 rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-amber-800">{pendingCount}</span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden font-mono text-[11px] tabular-nums text-slate-500 lg:block">{today}</span>
            {loading ? (
              <span className="hidden h-9 w-28 items-center rounded-xl border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-500 sm:flex sm:w-44">Loading users…</span>
            ) : users.length === 0 ? (
              <span className="hidden h-9 w-28 items-center rounded-xl border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-500 sm:flex sm:w-44">Seed demo users</span>
            ) : (
              <select
                aria-label="Switch demo user"
                value={switcherValue}
                onChange={(event) => setCurrentUserId(event.target.value)}
                className="h-9 w-28 truncate rounded-xl border border-slate-200 bg-slate-50 px-2 text-[11px] font-medium text-slate-700 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 sm:w-44 sm:text-xs"
              >
                {seeker ? (<option value={seeker.id}>Seeker: {seeker.name}</option>) : null}
                {owner ? <option value={owner.id}>Owner: {owner.name}</option> : null}
                {extraUser ? (<option value={extraUser.id}>{extraUser.name}</option>) : null}
                <option value={DEMO_USER_NONE}>No Demo User</option>
              </select>
            )}
            <AddMenu />
          </div>
        </div>
      </header>
  );
}

export function SiteHeader() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md" />
      }
    >
      <SiteHeaderInner />
    </Suspense>
  );
}
