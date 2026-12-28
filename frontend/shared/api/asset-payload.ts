import { isAssetType, isEnvironment } from "../domain/asset-values.ts";
import type {
  AssetSummary,
  AssetView,
  Environment,
  GroupCount,
  Renewal,
} from "../types/certwatch.ts";
import {
  asRecord,
  invalidPayload,
  readArray,
  readExpiryStatus,
  readNumber,
  readString,
} from "./payload-readers.ts";

export function parseAssets(payload: unknown): AssetView[] {
  return readArray(payload).map(parseAsset);
}

export function parseAsset(payload: unknown): AssetView {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    asset_type: readAssetType(body.asset_type),
    environment: readEnvironment(body.environment),
    expiry_date: readString(body, "expiry_date"),
    owner_id: readNumber(body, "owner_id"),
    owner_name: readString(body, "owner_name"),
    project_id: readNumber(body, "project_id"),
    project_name: readString(body, "project_name"),
    service_name: readString(body, "service_name"),
    notes: readString(body, "notes"),
    status: readString(body, "status"),
    expiry_status: readExpiryStatus(body.expiry_status),
    days_until_expiry: readNumber(body, "days_until_expiry"),
  };
}

export function parseRenewals(payload: unknown): Renewal[] {
  return readArray(payload).map(parseRenewal);
}

export function parseRenewal(payload: unknown): Renewal {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    asset_id: readNumber(body, "asset_id"),
    old_expiry_date: readString(body, "old_expiry_date"),
    new_expiry_date: readString(body, "new_expiry_date"),
    renewed_on: readString(body, "renewed_on"),
    renewed_at: readString(body, "renewed_at"),
    note: readString(body, "note"),
  };
}

export function parseAssetSummary(payload: unknown): AssetSummary {
  const body = asRecord(payload);
  return {
    total_assets: readNumber(body, "total_assets"),
    overdue_count: readNumber(body, "overdue_count"),
    due_soon_count: readNumber(body, "due_soon_count"),
    ok_count: readNumber(body, "ok_count"),
    counts_by_environment: parseGroupCounts(body.counts_by_environment),
  };
}

function parseGroupCounts(payload: unknown): GroupCount[] {
  return readArray(payload).map((row) => {
    const body = asRecord(row);
    return {
      label: readString(body, "label"),
      count: readNumber(body, "count"),
    };
  });
}

function readAssetType(value: unknown): AssetView["asset_type"] {
  if (typeof value === "string" && isAssetType(value)) {
    return value;
  }
  throw invalidPayload();
}

function readEnvironment(value: unknown): Environment {
  if (typeof value === "string" && isEnvironment(value)) {
    return value;
  }
  throw invalidPayload();
}
