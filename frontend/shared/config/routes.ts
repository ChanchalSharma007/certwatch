export const ROUTES = {
  radar: "/",
  login: "/login",
  projects: "/projects",
  assets: "/assets",
  azureSync: "/azure-sync",
  owners: "/owners",
  reports: "/reports",
  environmentReport: "/reports/environments",
} as const;

export const PROJECT_QUERY_KEY = "project";

export function assetHref(assetId: number): string {
  return `${ROUTES.assets}/${assetId}`;
}

export function azureSyncHref(projectId: number): string {
  return `${ROUTES.azureSync}?${PROJECT_QUERY_KEY}=${projectId}`;
}
