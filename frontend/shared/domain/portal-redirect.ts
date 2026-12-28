import { ROUTES } from "../config/routes.ts";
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
    return pathname === ROUTES.login ? STAY : { kind: "redirect", path: ROUTES.login };
  }
  if (mustLeavePath(account, pathname)) {
    return { kind: "redirect", path: homePathForAccount(account) };
  }
  return STAY;
}

function mustLeavePath(account: Account, pathname: string): boolean {
  return (
    pathname === ROUTES.login ||
    shouldLeaveAdminPortal(account, pathname) ||
    shouldLeaveOwnerPortal(account, pathname)
  );
}
