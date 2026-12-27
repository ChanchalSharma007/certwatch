import { ApiError } from "./api-error.ts";
import { API_RESPONSE_INVALID } from "./api-messages.ts";
import { isAssetType, isEnvironment } from "./asset-values.ts";
import {
  ACCOUNT_ROLES,
  EXPIRY_STATUSES,
  type Account,
  type AssetSummary,
  type AssetView,
  type Environment,
  type ExpiryStatus,
  type GroupCount,
  type HealthResponse,
  type LoginResult,
  type Owner,
  type Project,
  type ProjectSummary,
  type ProjectView,
  type Renewal,
} from "../types/certwatch.ts";

export function parseHealth(payload: unknown): HealthResponse {
  const body = asRecord(payload);
  return { status: readString(body, "status") };
}

export function parseLoginResult(payload: unknown): LoginResult {
  const body = asRecord(payload);
  return {
    token: readString(body, "token"),
    token_type: readString(body, "token_type"),
    expires_at: readString(body, "expires_at"),
    account: parseAccount(body.account),
  };
}

export function parseAccount(payload: unknown): Account {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    email: readString(body, "email"),
    role: readRole(body.role),
    owner_id: readNullableNumber(body, "owner_id"),
    display_name: readString(body, "display_name"),
  };
}

export function parseOwners(payload: unknown): Owner[] {
  return readArray(payload).map(parseOwner);
}

export function parseOwner(payload: unknown): Owner {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    email: readString(body, "email"),
    password: readOptionalPassword(body.password),
  };
}

export function parseProjects(payload: unknown): ProjectView[] {
  return readArray(payload).map(parseProjectView);
}

export function parseProjectView(payload: unknown): ProjectView {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    owner_id: readNumber(body, "owner_id"),
    owner_name: readString(body, "owner_name"),
    asset_count: readNumber(body, "asset_count"),
    overdue_count: readNumber(body, "overdue_count"),
    due_soon_count: readNumber(body, "due_soon_count"),
    ok_count: readNumber(body, "ok_count"),
    action_status: readExpiryStatus(body.action_status),
  };
}

export function parseProject(payload: unknown): Project {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    owner_id: readNumber(body, "owner_id"),
  };
}

export function parseProjectSummary(payload: unknown): ProjectSummary {
  const body = asRecord(payload);
  return {
    total_projects: readNumber(body, "total_projects"),
    projects_needing_action: readNumber(body, "projects_needing_action"),
    overdue_project_count: readNumber(body, "overdue_project_count"),
    due_soon_project_count: readNumber(body, "due_soon_project_count"),
    ok_project_count: readNumber(body, "ok_project_count"),
    projects: parseProjects(body.projects),
  };
}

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
    counts_by_owner: parseGroupCounts(body.counts_by_owner),
  };
}

export function parseLogout(payload: unknown): { status: string } {
  const body = asRecord(payload);
  return { status: readString(body, "status") };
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

function asRecord(payload: unknown): Record<string, unknown> {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw invalidPayload();
  }
  return payload as Record<string, unknown>;
}

function readArray(payload: unknown): unknown[] {
  if (!Array.isArray(payload)) {
    throw invalidPayload();
  }
  return payload;
}

function readString(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== "string") {
    throw invalidPayload();
  }
  return value;
}

function readNumber(body: Record<string, unknown>, key: string): number {
  const value = body[key];
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw invalidPayload();
  }
  return value;
}

function readOptionalPassword(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw invalidPayload();
  }
  return value;
}

function readNullableNumber(
  body: Record<string, unknown>,
  key: string,
): number | null {
  const value = body[key];
  if (value === null) {
    return null;
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw invalidPayload();
  }
  return value;
}

function readRole(value: unknown): Account["role"] {
  if (typeof value === "string" && (ACCOUNT_ROLES as readonly string[]).includes(value)) {
    return value as Account["role"];
  }
  throw invalidPayload();
}

function readExpiryStatus(value: unknown): ExpiryStatus {
  if (typeof value === "string" && (EXPIRY_STATUSES as readonly string[]).includes(value)) {
    return value as ExpiryStatus;
  }
  throw invalidPayload();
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

function invalidPayload(): ApiError {
  return new ApiError(API_RESPONSE_INVALID, 0);
}
