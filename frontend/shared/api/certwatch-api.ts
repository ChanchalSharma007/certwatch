import { apiGet, apiPost, apiPut } from "@/shared/api/api-client";
import {
  parseAsset,
  parseAssetSummary,
  parseAssets,
  parseRenewal,
  parseRenewals,
} from "@/shared/api/asset-payload";
import { parseAccount, parseLoginResult, parseLogout } from "@/shared/api/auth-payload";
import { parseHealth } from "@/shared/api/health-payload";
import { parseOwner, parseOwners } from "@/shared/api/owner-payload";
import {
  parseProject,
  parseProjectSummary,
  parseProjectView,
  parseProjects,
} from "@/shared/api/project-payload";
import {
  ASSETS_PATH,
  AUTH_LOGIN_PATH,
  AUTH_LOGOUT_PATH,
  AUTH_ME_PATH,
  HEALTH_PATH,
  OWNERS_PATH,
  ownerPath,
  PROJECTS_PATH,
  REPORTS_PROJECTS_PATH,
  REPORTS_SUMMARY_PATH,
  assetPath,
  assetRenewalsPath,
  environmentReportPath,
  projectAssetsPath,
  projectOwnerPath,
  projectPath,
} from "@/shared/api/api-paths";
import type {
  Account,
  AssetSummary,
  AssetView,
  AssetWrite,
  Environment,
  HealthResponse,
  LoginResult,
  Owner,
  OwnerWrite,
  Project,
  ProjectCreate,
  ProjectSummary,
  ProjectView,
  Renewal,
  RenewalWrite,
} from "@/shared/types/certwatch";

export async function fetchHealth(): Promise<HealthResponse> {
  return parseHealth(await apiGet<unknown>(HEALTH_PATH));
}

export async function login(email: string, password: string): Promise<LoginResult> {
  return parseLoginResult(await apiPost<unknown>(AUTH_LOGIN_PATH, { email, password }));
}

export async function logout(): Promise<{ status: string }> {
  return parseLogout(await apiPost<unknown>(AUTH_LOGOUT_PATH));
}

export async function fetchCurrentAccount(): Promise<Account> {
  return parseAccount(await apiGet<unknown>(AUTH_ME_PATH));
}

export async function fetchOwners(): Promise<Owner[]> {
  return parseOwners(await apiGet<unknown>(OWNERS_PATH));
}

export async function createOwner(owner: OwnerWrite): Promise<Owner> {
  return parseOwner(await apiPost<unknown>(OWNERS_PATH, owner));
}

export async function updateOwner(
  ownerId: number,
  owner: OwnerWrite,
): Promise<Owner> {
  return parseOwner(await apiPut<unknown>(ownerPath(ownerId), owner));
}

export async function fetchProjects(): Promise<ProjectView[]> {
  return parseProjects(await apiGet<unknown>(PROJECTS_PATH));
}

export async function fetchProject(projectId: number): Promise<ProjectView> {
  return parseProjectView(await apiGet<unknown>(projectPath(projectId)));
}

export async function fetchProjectAssets(projectId: number): Promise<AssetView[]> {
  return parseAssets(await apiGet<unknown>(projectAssetsPath(projectId)));
}

export async function createProject(payload: ProjectCreate): Promise<Project> {
  return parseProject(await apiPost<unknown>(PROJECTS_PATH, payload));
}

export async function reassignProject(
  projectId: number,
  ownerId: number,
): Promise<ProjectView> {
  return parseProjectView(
    await apiPut<unknown>(projectOwnerPath(projectId), { owner_id: ownerId }),
  );
}

export async function fetchProjectSummary(): Promise<ProjectSummary> {
  return parseProjectSummary(await apiGet<unknown>(REPORTS_PROJECTS_PATH));
}

export async function fetchAsset(assetId: number): Promise<AssetView> {
  return parseAsset(await apiGet<unknown>(assetPath(assetId)));
}

export async function createAsset(payload: AssetWrite): Promise<AssetView> {
  return parseAsset(await apiPost<unknown>(ASSETS_PATH, payload));
}

export async function updateAsset(
  assetId: number,
  payload: AssetWrite,
): Promise<AssetView> {
  return parseAsset(await apiPut<unknown>(assetPath(assetId), payload));
}

export async function fetchRenewals(assetId: number): Promise<Renewal[]> {
  return parseRenewals(await apiGet<unknown>(assetRenewalsPath(assetId)));
}

export async function createRenewal(
  assetId: number,
  payload: RenewalWrite,
): Promise<Renewal> {
  return parseRenewal(await apiPost<unknown>(assetRenewalsPath(assetId), payload));
}

export async function fetchSummary(): Promise<AssetSummary> {
  return parseAssetSummary(await apiGet<unknown>(REPORTS_SUMMARY_PATH));
}

export async function fetchEnvironmentReport(
  environment: Environment,
): Promise<AssetView[]> {
  return parseAssets(await apiGet<unknown>(environmentReportPath(environment)));
}
