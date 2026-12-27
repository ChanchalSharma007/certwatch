export const ASSET_TYPES = ["certificate", "api_token", "client_secret"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export const ENVIRONMENTS = ["dev", "qa", "prod"] as const;
export type Environment = (typeof ENVIRONMENTS)[number];

export const EXPIRY_STATUSES = ["OK", "DUE_SOON", "OVERDUE"] as const;
export type ExpiryStatus = (typeof EXPIRY_STATUSES)[number];

export const ACCOUNT_ROLES = ["owner", "admin", "employee"] as const;
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

export const LIFECYCLE_ACTIVE = "active";
export const TOKEN_TYPE_BEARER = "bearer";
export const ROLE_ADMIN: AccountRole = "admin";
export const ROLE_OWNER: AccountRole = "owner";

export type Owner = {
  id: number;
  name: string;
  email: string;
  password: string | null;
};

export type Account = {
  id: number;
  email: string;
  role: AccountRole;
  owner_id: number | null;
  display_name: string;
};

export type LoginResult = {
  token: string;
  token_type: string;
  expires_at: string;
  account: Account;
};

export type Project = {
  id: number;
  name: string;
  owner_id: number;
};

export type ProjectView = {
  id: number;
  name: string;
  owner_id: number;
  owner_name: string;
  asset_count: number;
  overdue_count: number;
  due_soon_count: number;
  ok_count: number;
  action_status: ExpiryStatus;
};

export type ProjectSummary = {
  total_projects: number;
  projects_needing_action: number;
  overdue_project_count: number;
  due_soon_project_count: number;
  ok_project_count: number;
  projects: ProjectView[];
};

export type ProjectCreate = {
  name: string;
  owner_id?: number;
};

export type AssetView = {
  id: number;
  name: string;
  asset_type: AssetType;
  environment: Environment;
  expiry_date: string;
  owner_id: number;
  owner_name: string;
  project_id: number;
  project_name: string;
  service_name: string;
  notes: string;
  status: string;
  expiry_status: ExpiryStatus;
  days_until_expiry: number;
};

export type AssetWrite = {
  name: string;
  asset_type: AssetType;
  environment: Environment;
  expiry_date: string;
  owner_id: number;
  project_id: number;
  service_name: string;
  notes: string;
};

export type Renewal = {
  id: number;
  asset_id: number;
  old_expiry_date: string;
  new_expiry_date: string;
  renewed_on: string;
  renewed_at: string;
  note: string;
};

export type RenewalWrite = {
  new_expiry_date: string;
  note: string;
};

export type GroupCount = {
  label: string;
  count: number;
};

export type AssetSummary = {
  total_assets: number;
  overdue_count: number;
  due_soon_count: number;
  ok_count: number;
  counts_by_environment: GroupCount[];
  counts_by_owner: GroupCount[];
};

export type HealthResponse = {
  status: string;
};

export type ApiErrorBody = {
  detail: string;
};
