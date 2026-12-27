import { ROLE_ADMIN, type Account } from "../types/certwatch.ts";

export const ADMIN_HOME_PATH = "/owners";
export const OWNER_HOME_PATH = "/";
export const OWNERS_PATH = "/owners";

export function homePathForAccount(account: Account): string {
  if (account.role === ROLE_ADMIN) {
    return ADMIN_HOME_PATH;
  }
  return OWNER_HOME_PATH;
}

export function isAdminPortalPath(pathname: string): boolean {
  return pathname === OWNERS_PATH;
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
