import {
  NAV_OWNERS,
  NAV_PROJECTS,
  NAV_RADAR,
  NAV_REPORTS,
} from "@/shared/config/shell-messages";
import { isAdmin } from "@/shared/domain/account-role";
import { ROUTES } from "@/shared/config/routes";
import type { Account } from "@/shared/types/certwatch";

export type NavItem = {
  href: string;
  label: string;
};

export { isActivePath } from "@/shared/domain/active-path";

export const PILL_NAV_ITEMS: NavItem[] = [
  { href: ROUTES.radar, label: NAV_RADAR },
  { href: ROUTES.projects, label: NAV_PROJECTS },
  { href: ROUTES.reports, label: NAV_REPORTS },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [{ href: ROUTES.owners, label: NAV_OWNERS }];

export function navItemsForAccount(account: Account): NavItem[] {
  if (isAdmin(account)) {
    return ADMIN_NAV_ITEMS;
  }
  return PILL_NAV_ITEMS;
}
