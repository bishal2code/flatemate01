"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
  label = "Search",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <Search className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-slate-400" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-10 rounded-xl border-slate-200 bg-white pl-9 text-sm"
      />
    </div>
  );
}
