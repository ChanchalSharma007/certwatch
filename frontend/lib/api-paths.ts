export const API_PROXY_PREFIX = "/certwatch-api";

export const HEALTH_PATH = "/health";
export const AUTH_LOGIN_PATH = "/auth/login";
export const AUTH_LOGOUT_PATH = "/auth/logout";
export const AUTH_ME_PATH = "/auth/me";
export const OWNERS_PATH = "/owners";

export function ownerPath(ownerId: number): string {
  return `${OWNERS_PATH}/${ownerId}`;
}
export const PROJECTS_PATH = "/projects";
export const ASSETS_PATH = "/assets";
export const REPORTS_SUMMARY_PATH = "/reports/summary";
export const REPORTS_PROJECTS_PATH = "/reports/projects";

export function projectPath(projectId: number): string {
  return `${PROJECTS_PATH}/${projectId}`;
}

export function projectAssetsPath(projectId: number): string {
  return `${projectPath(projectId)}/assets`;
}

export function projectOwnerPath(projectId: number): string {
  return `${projectPath(projectId)}/owner`;
}

export function assetPath(assetId: number): string {
  return `${ASSETS_PATH}/${assetId}`;
}

export function assetRenewalsPath(assetId: number): string {
  return `${assetPath(assetId)}/renewals`;
}

export function environmentReportPath(environment: string): string {
  return `/reports/environments/${environment}`;
}
