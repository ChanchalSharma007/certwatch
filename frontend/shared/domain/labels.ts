import type { AssetType, Environment, ExpiryStatus } from "../types/certwatch.ts";

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  certificate: "Certificate",
  api_token: "API token",
  client_secret: "Client secret",
};

export const ENVIRONMENT_LABELS: Record<Environment, string> = {
  dev: "Dev",
  qa: "QA",
  prod: "Prod",
};

export const EXPIRY_STATUS_LABELS: Record<ExpiryStatus, string> = {
  OK: "OK",
  DUE_SOON: "Due soon",
  OVERDUE: "Overdue",
};

export const LIFECYCLE_LABEL = "Active";
