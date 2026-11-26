"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Map, Search, Users } from "lucide-react";
import { cn } from "cn";
import { usePendingCount } from "@/lib/use-pending-count";
import { Suspense } from "react";

const ITEMS = [
  { href: "/", label: "Browse", icon: Search },
  { href: "/map", label: "Map", icon: Map },
  { href: "/flatmates", label: "Flatmates", icon: Users },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

function MobileNavInner() {
  const pathname = usePathname();
  const pendingCount = usePendingCount();

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-30 grid h-14 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
        {ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                active ? "text-teal-700" : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
              {item.href === "/dashboard" && pendingCount > 0 ? (
                <span className="absolute right-[24%] top-1.5 grid h-4 min-w-4 place-items-center rounded-md bg-amber-100 px-1 font-mono text-[10px] tabular-nums text-amber-800">
                  {pendingCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={null}>
      <MobileNavInner />
    </Suspense>
  );
}
