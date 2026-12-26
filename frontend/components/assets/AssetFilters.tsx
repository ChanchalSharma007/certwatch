"use client";

import type { ReactNode } from "react";
import { SelectInput, TextInput } from "@/components/ui/Field";
import {
  parseAssetTypeFilter,
  parseEnvironmentFilter,
  parseExpiryStatus,
  parseOwnerFilter,
  type AssetFilterState,
} from "@/lib/asset-filters";
import { ASSET_TYPE_LABELS, ENVIRONMENT_LABELS, EXPIRY_STATUS_LABELS } from "@/lib/labels";
import {
  ALL_ENVIRONMENTS,
  ALL_OWNERS,
  ALL_STATUSES,
  ALL_TYPES,
  SEARCH_ASSETS,
  SEARCH_PLACEHOLDER,
} from "@/components/assets/asset-messages";
import {
  ASSET_TYPES,
  ENVIRONMENTS,
  EXPIRY_STATUSES,
  type AssetView,
} from "@/types/certwatch";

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
    />
  );
}

function FilterLayout({
  gridClass,
  search,
  selects,
}: {
  gridClass: string;
  search: ReactNode;
  selects: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-end">
      {search}
      <div className={`grid gap-2 ${gridClass}`}>{selects}</div>
    </div>
  );
}

function SearchField({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <label className="block min-w-0 flex-1 text-sm font-medium text-ink">
      {SEARCH_ASSETS}
      <TextInput
        value={filters.query}
        placeholder={SEARCH_PLACEHOLDER}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
      />
    </label>
  );
}

function TypeFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <SelectInput
      aria-label={ALL_TYPES}
      value={filters.assetType}
      onChange={(event) =>
        onChange({
          ...filters,
          assetType: parseAssetTypeFilter(event.target.value),
        })
      }
    >
      <option value="all">{ALL_TYPES}</option>
      {ASSET_TYPES.map((type) => (
        <option key={type} value={type}>
          {ASSET_TYPE_LABELS[type]}
        </option>
      ))}
    </SelectInput>
  );
}

function EnvironmentFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <SelectInput
      aria-label={ALL_ENVIRONMENTS}
      value={filters.environment}
      onChange={(event) =>
        onChange({
          ...filters,
          environment: parseEnvironmentFilter(event.target.value),
        })
      }
    >
      <option value="all">{ALL_ENVIRONMENTS}</option>
      {ENVIRONMENTS.map((environment) => (
        <option key={environment} value={environment}>
          {ENVIRONMENT_LABELS[environment]}
        </option>
      ))}
    </SelectInput>
  );
}

function OwnerFilter({
  assets,
  filters,
  onChange,
}: {
  assets: AssetView[];
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  const owners = uniqueOwners(assets);
  return (
    <SelectInput
      aria-label={ALL_OWNERS}
      value={String(filters.ownerId)}
      onChange={(event) =>
        onChange({
          ...filters,
          ownerId: parseOwnerFilter(event.target.value),
        })
      }
    >
      <option value="all">{ALL_OWNERS}</option>
      {owners.map((owner) => (
        <option key={owner.id} value={owner.id}>
          {owner.name}
        </option>
      ))}
    </SelectInput>
  );
}

function StatusFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <SelectInput
      aria-label={ALL_STATUSES}
      value={filters.expiryStatus}
      onChange={(event) =>
        onChange({
          ...filters,
          expiryStatus: parseExpiryStatus(event.target.value),
        })
      }
    >
      <option value="all">{ALL_STATUSES}</option>
      {EXPIRY_STATUSES.map((status) => (
        <option key={status} value={status}>
          {EXPIRY_STATUS_LABELS[status]}
        </option>
      ))}
    </SelectInput>
  );
}

function uniqueOwners(assets: AssetView[]): { id: number; name: string }[] {
  const owners = new Map<number, string>();
  for (const asset of assets) {
    owners.set(asset.owner_id, asset.owner_name);
  }
  return Array.from(owners.entries()).map(([id, name]) => ({ id, name }));
}
