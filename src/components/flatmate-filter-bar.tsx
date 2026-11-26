"use client";

import { FilterSelect } from "@/components/filter-select";
import { SearchInput } from "@/components/search-input";
import { AREA_NAMES, BUDGET_RANGES, OCCUPATION_OPTIONS } from "@/lib/constants";
import type { FlatmateFilters } from "@/lib/filter-listings";

export function FlatmateFilterBar({
  filters,
  onChange,
}: {
  filters: FlatmateFilters;
  onChange: (next: Partial<FlatmateFilters>) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <SearchInput
          label="Search"
          value={filters.tag}
          onChange={(tag) => onChange({ tag })}
          placeholder="Keyword or tag"
        />
        <FilterSelect
          label="Pokhara Area"
          value={filters.area}
          options={[{ value: "all", label: "All Areas" }, ...AREA_NAMES.map((area) => ({ value: area, label: area }))]}
          onValueChange={(area) => onChange({ area })}
        />
        <FilterSelect
          label="Budget"
          value={filters.budget}
          options={BUDGET_RANGES as unknown as any}
          onValueChange={(budget) => onChange({ budget })}
        />
        <FilterSelect
          label="Occupation"
          value={filters.occupation}
          options={[{ value: "all", label: "All Occupations" }, ...OCCUPATION_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))]}
          onValueChange={(occupation) => onChange({ occupation })}
        />
        <FilterSelect
          label="Smoking"
          value={filters.smoking}
          options={[{ value: "any", label: "Any" }, { value: "non-smoking", label: "Non‑smoking" }, { value: "smoking", label: "Smoking" }]}
          onValueChange={(smoking) => onChange({ smoking })}
        />
        <FilterSelect
          label="Drinking"
          value={filters.drinking}
          options={[{ value: "any", label: "Any" }, { value: "no-drinking", label: "No drinking" }, { value: "drinking", label: "Drinks" }]}
          onValueChange={(drinking) => onChange({ drinking })}
        />
      </div>
    </div>
  );
}
