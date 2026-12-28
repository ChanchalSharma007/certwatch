import { isAssetType, isEnvironment } from "../../../shared/domain/asset-values.ts";
import { containsText } from "../../../shared/domain/contains-text.ts";
import type {
  AssetType,
  AssetView,
  Environment,
  ExpiryStatus,
} from "../../../shared/types/certwatch.ts";

export type AssetFilterState = {
  query: string;
  assetType: AssetType | "all";
  environment: Environment | "all";
  ownerId: number | "all";
  expiryStatus: ExpiryStatus | "all";
};

export const EMPTY_ASSET_FILTERS: AssetFilterState = {
  query: "",
  assetType: "all",
  environment: "all",
  ownerId: "all",
  expiryStatus: "all",
};

export function parseAssetTypeFilter(
  value: string,
): AssetFilterState["assetType"] {
  if (isAssetType(value)) {
    return value;
  }
  return "all";
}

export function parseEnvironmentFilter(
  value: string,
): AssetFilterState["environment"] {
  if (isEnvironment(value)) {
    return value;
  }
  return "all";
}

export function parseOwnerFilter(value: string): AssetFilterState["ownerId"] {
  if (value === "all") {
    return "all";
  }
  const ownerId = Number(value);
  if (!Number.isInteger(ownerId) || ownerId <= 0) {
    return "all";
  }
  return ownerId;
}

export function filterAssets(
  assets: AssetView[],
  filters: AssetFilterState,
): AssetView[] {
  return assets.filter((asset) => matchesFilters(asset, filters));
}

export function hasAppliedAssetFilters(filters: AssetFilterState): boolean {
  return (
    filters.query.trim() !== "" ||
    filters.assetType !== "all" ||
    filters.environment !== "all" ||
    filters.ownerId !== "all" ||
    filters.expiryStatus !== "all"
  );
}

function matchesFilters(asset: AssetView, filters: AssetFilterState): boolean {
  return (
    matchesQuery(asset, filters.query) &&
    matchesValue(asset.asset_type, filters.assetType) &&
    matchesValue(asset.environment, filters.environment) &&
    matchesOwner(asset.owner_id, filters.ownerId) &&
    matchesValue(asset.expiry_status, filters.expiryStatus)
  );
}

function matchesQuery(asset: AssetView, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") {
    return true;
  }
  return containsText([asset.name, asset.service_name, asset.owner_name], needle);
}

function matchesValue<T extends string>(value: T, selected: T | "all"): boolean {
  return selected === "all" || value === selected;
}

function matchesOwner(ownerId: number, selected: number | "all"): boolean {
  return selected === "all" || ownerId === selected;
}
