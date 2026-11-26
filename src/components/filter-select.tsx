"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "cn";

export type FilterOption = {
  value: string;
  label: string;
};

export function FilterSelect({
  label,
  value,
  options,
  onValueChange,
  className,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onValueChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <Select
        value={value}
        onValueChange={(next) =>
          onValueChange(next ?? options[0]?.value ?? "")
        }
      >
        <SelectTrigger
          aria-label={label}
          className="h-10 w-full rounded-xl border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
