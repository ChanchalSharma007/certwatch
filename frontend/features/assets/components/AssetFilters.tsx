"use client";

import type { ReactNode } from "react";
import { Button } from "@/shared/ui/Button";
import {
  EnvironmentFilter,
  OwnerFilter,
  SearchField,
  StatusFilter,
  TypeFilter,
} from "@/features/assets/components/asset-filter-fields";
import {
  EMPTY_ASSET_FILTERS,
  hasAppliedAssetFilters,
  type AssetFilterState,
} from "@/features/assets/lib/asset-filters";
import { CLEAR_FILTERS } from "@/features/assets/asset-messages";
import type { AssetView } from "@/shared/types/certwatch";

export function AssetFiltersWithStatus({
  assets,
  filters,
  onChange,
}: {
  assets: AssetView[];
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <FilterLayout
      gridClass="grid-cols-2 lg:grid-cols-4"
      search={<SearchField filters={filters} onChange={onChange} />}
      selects={
        <>
          <TypeFilter filters={filters} onChange={onChange} />
          <EnvironmentFilter filters={filters} onChange={onChange} />
          <OwnerFilter assets={assets} filters={filters} onChange={onChange} />
          <StatusFilter filters={filters} onChange={onChange} />
        </>
      }
      clearFilters={
        hasAppliedAssetFilters(filters) ? (
          <ClearFiltersButton onClear={() => onChange(EMPTY_ASSET_FILTERS)} />
        ) : null
      }
    />
  );
}

function FilterLayout({
  gridClass,
  search,
  selects,
  clearFilters,
}: {
  gridClass: string;
  search: ReactNode;
  selects: ReactNode;
  clearFilters: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-2">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-end">
        {search}
        <div className={`grid gap-2 ${gridClass}`}>{selects}</div>
      </div>
      {clearFilters}
    </div>
  );
}

function ClearFiltersButton({ onClear }: { onClear: () => void }) {
  return (
    <div>
      <Button variant="secondary" className="gap-2" onClick={onClear}>
        <ClearFiltersIcon />
        {CLEAR_FILTERS}
      </Button>
    </div>
  );
}

function ClearFiltersIcon() {
  return (
    <svg className="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M6.2 6.2 13.8 13.8M13.8 6.2 6.2 13.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
