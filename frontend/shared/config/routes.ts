export const ROUTES = {
  radar: "/",
  login: "/login",
  projects: "/projects",
  assets: "/assets",
  owners: "/owners",
  reports: "/reports",
  environmentReport: "/reports/environments",
} as const;

export function assetHref(assetId: number): string {
  return `${ROUTES.assets}/${assetId}`;
}
