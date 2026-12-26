import { PROJECTS_HREF } from "./project-filters.ts";

const ASSETS_NAV_HREF = "/assets";
const RADAR_NAV_HREF = "/";

export function isActivePath(pathname: string, href: string): boolean {
  if (href === RADAR_NAV_HREF) {
    return pathname === RADAR_NAV_HREF;
  }
  if (href === PROJECTS_HREF) {
    return isProjectsPath(pathname);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isProjectsPath(pathname: string): boolean {
  return (
    pathname === PROJECTS_HREF ||
    pathname === ASSETS_NAV_HREF ||
    pathname.startsWith(`${ASSETS_NAV_HREF}/`)
  );
}
