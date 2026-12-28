"use client";

import { EnumSelect } from "@/shared/ui/EnumSelect";
import { SelectInput, TextInput } from "@/shared/ui/Field";
import {
  parseAssetTypeFilter,
  parseEnvironmentFilter,
  parseOwnerFilter,
  type AssetFilterState,
} from "@/features/assets/lib/asset-filters";
import { parseExpiryStatus } from "@/shared/domain/project-filters";
import { ASSET_TYPE_LABELS, ENVIRONMENT_LABELS, EXPIRY_STATUS_LABELS } from "@/shared/domain/labels";
import {
  ALL_ENVIRONMENTS,
  ALL_OWNERS,
  ALL_STATUSES,
  ALL_TYPES,
  SEARCH_ASSETS,
  SEARCH_PLACEHOLDER,
} from "@/features/assets/asset-messages";
import {
  ASSET_TYPES,
  ENVIRONMENTS,
  EXPIRY_STATUSES,
  type AssetView,
} from "@/shared/types/certwatch";

const APPLIED_FILTER_CLASS = "!border-ink/25 !bg-teal";

export function SearchField({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  const isApplied = filters.query.trim() !== "";
  return (
    <label className="block min-w-0 flex-1 text-sm font-medium text-ink">
      {SEARCH_ASSETS}
      <TextInput
        value={filters.query}
        placeholder={SEARCH_PLACEHOLDER}
        className={isApplied ? APPLIED_FILTER_CLASS : ""}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
      />
    </label>
  );
}

export function TypeFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <EnumSelect
      ariaLabel={ALL_TYPES}
      values={ASSET_TYPES}
      labels={ASSET_TYPE_LABELS}
      value={filters.assetType}
      allLabel={ALL_TYPES}
      className={filters.assetType === "all" ? "" : APPLIED_FILTER_CLASS}
      onChange={(value) =>
        onChange({
          ...filters,
          assetType: parseAssetTypeFilter(value),
        })
      }
    />
  );
}

export function EnvironmentFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <EnumSelect
      ariaLabel={ALL_ENVIRONMENTS}
      values={ENVIRONMENTS}
      labels={ENVIRONMENT_LABELS}
      value={filters.environment}
      allLabel={ALL_ENVIRONMENTS}
      className={filters.environment === "all" ? "" : APPLIED_FILTER_CLASS}
      onChange={(value) =>
        onChange({
          ...filters,
          environment: parseEnvironmentFilter(value),
        })
      }
    />
  );
}

export function OwnerFilter({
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
      className={filters.ownerId === "all" ? "" : APPLIED_FILTER_CLASS}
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

export function StatusFilter({
  filters,
  onChange,
}: {
  filters: AssetFilterState;
  onChange: (filters: AssetFilterState) => void;
}) {
  return (
    <EnumSelect
      ariaLabel={ALL_STATUSES}
      values={EXPIRY_STATUSES}
      labels={EXPIRY_STATUS_LABELS}
      value={filters.expiryStatus}
      allLabel={ALL_STATUSES}
      className={filters.expiryStatus === "all" ? "" : APPLIED_FILTER_CLASS}
      onChange={(value) =>
        onChange({
          ...filters,
          expiryStatus: parseExpiryStatus(value),
        })
      }
    />
  );
}

function uniqueOwners(assets: AssetView[]): { id: number; name: string }[] {
  const owners = new Map<number, string>();
  for (const asset of assets) {
    owners.set(asset.owner_id, asset.owner_name);
  }
  return Array.from(owners.entries()).map(([id, name]) => ({ id, name }));
}
