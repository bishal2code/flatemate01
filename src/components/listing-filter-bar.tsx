"use client";

import { FilterSelect } from "@/components/filter-select";
import { SearchInput } from "@/components/search-input";
import { AREA_NAMES, PRICE_RANGES } from "@/lib/constants";
import type { ListingFilters } from "@/lib/filter-listings";

const AREA_OPTIONS = [
  { value: "all", label: "All Areas" },
  ...AREA_NAMES.map((area) => ({ value: area, label: area })),
];

const TYPE_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "room", label: "Room" },
  { value: "flat", label: "Flat" },
  { value: "shared_room", label: "Shared Room" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low" },
  { value: "price-desc", label: "Price: High" },
];

export function ListingFilterBar({
  filters,
  onChange,
}: {
  filters: ListingFilters;
  onChange: (next: Partial<ListingFilters>) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          label="Search"
          value={filters.query}
          onChange={(query) => onChange({ query })}
          placeholder="Area or keyword"
        />
        <FilterSelect
          label="Pokhara Area"
          value={filters.area}
          options={AREA_OPTIONS}
          onValueChange={(area) => onChange({ area })}
        />
        <FilterSelect
          label="Price Range"
          value={filters.price}
          options={[...PRICE_RANGES]}
          onValueChange={(price) => onChange({ price })}
        />
        <FilterSelect
          label="Property Type"
          value={filters.type}
          options={TYPE_OPTIONS}
          onValueChange={(type) => onChange({ type })}
        />
        <FilterSelect
          label="Sort"
          value={filters.sort}
          options={SORT_OPTIONS}
          onValueChange={(sort) => onChange({ sort })}
        />
      </div>
    </div>
  );
}
