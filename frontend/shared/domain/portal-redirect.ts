import { LOGIN_PATH } from "../api/auth-keys.ts";
import type { Account } from "../types/certwatch.ts";
import {
  homePathForAccount,
  shouldLeaveAdminPortal,
  shouldLeaveOwnerPortal,
} from "./portal-home.ts";

export type PortalRedirect = { kind: "stay" } | { kind: "redirect"; path: string };

const STAY: PortalRedirect = { kind: "stay" };

export function redirectFor(
  account: Account | null,
  pathname: string,
): PortalRedirect {
  if (account === null) {
    return pathname === LOGIN_PATH ? STAY : { kind: "redirect", path: LOGIN_PATH };
  }
  if (mustLeavePath(account, pathname)) {
    return { kind: "redirect", path: homePathForAccount(account) };
  }
  return STAY;
}

function mustLeavePath(account: Account, pathname: string): boolean {
  return (
    pathname === LOGIN_PATH ||
    shouldLeaveAdminPortal(account, pathname) ||
    shouldLeaveOwnerPortal(account, pathname)
  );
}
