import { ROUTES } from "../config/routes.ts";
import { ROLE_ADMIN, type Account } from "../types/certwatch.ts";

export const ADMIN_HOME_PATH = ROUTES.owners;
export const OWNER_HOME_PATH = ROUTES.radar;

export function homePathForAccount(account: Account): string {
  if (account.role === ROLE_ADMIN) {
    return ADMIN_HOME_PATH;
  }
  return OWNER_HOME_PATH;
}

export function isAdminPortalPath(pathname: string): boolean {
  return pathname === ADMIN_HOME_PATH;
}

export function shouldLeaveAdminPortal(
  account: Account,
  pathname: string,
): boolean {
  return account.role === ROLE_ADMIN && !isAdminPortalPath(pathname);
}

export function shouldLeaveOwnerPortal(
  account: Account,
  pathname: string,
): boolean {
  return account.role !== ROLE_ADMIN && isAdminPortalPath(pathname);
}
