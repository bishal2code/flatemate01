"use client";

import Link from "next/link";
import { Plus, ChevronDown } from "lucide-react";
import { cn } from "cn";
import { useUser } from "@/components/providers/user-provider";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export default function AddMenu() {
  const { currentUser } = useUser();
  const isOwner = currentUser?.role === "owner";

  const listingLabel = isOwner ? "Post Room or Flat" : "Post Shared Room";
  const listingSubtext = isOwner ? "Pin location on Pokhara map" : "Existing tenant sharing a room";
  const flatmateLabel = "Create Flatmate Profile";
  const flatmateSubtext = isOwner ? "Available for Normal Users" : "Share habits, tags & rent share";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-xl bg-teal-700 px-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800",
          )}
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg">
        <DropdownMenuItem asChild>
          <Link href="/listings/new" className="flex flex-col p-2 hover:bg-slate-50">
            <span className="font-medium text-slate-900">{listingLabel}</span>
            <span className="text-xs text-slate-500">{listingSubtext}</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/flatmates/new" className="flex flex-col p-2 hover:bg-slate-50">
            <span className="font-medium text-slate-900">{flatmateLabel}</span>
            <span className="text-xs text-slate-500">{flatmateSubtext}</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
