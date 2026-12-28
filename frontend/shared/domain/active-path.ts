import { ROUTES } from "../config/routes.ts";

export function isActivePath(pathname: string, href: string): boolean {
  if (href === ROUTES.radar) {
    return pathname === ROUTES.radar;
  }
  if (href === ROUTES.projects) {
    return isProjectsPath(pathname);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isProjectsPath(pathname: string): boolean {
  return (
    pathname === ROUTES.projects ||
    pathname === ROUTES.assets ||
    pathname === ROUTES.azureSync ||
    pathname.startsWith(`${ROUTES.assets}/`)
  );
}
