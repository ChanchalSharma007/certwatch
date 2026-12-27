import {
  NAV_OWNERS,
  NAV_PROJECTS,
  NAV_RADAR,
  NAV_REPORTS,
} from "@/components/shell/shell-messages";
import { isAdmin } from "@/lib/account-role";
import { PROJECTS_HREF } from "@/lib/project-filters";
import type { Account } from "@/types/certwatch";

export type NavItem = {
  href: string;
  label: string;
};

export { isActivePath } from "@/lib/active-path";

export const PILL_NAV_ITEMS: NavItem[] = [
  { href: "/", label: NAV_RADAR },
  { href: PROJECTS_HREF, label: NAV_PROJECTS },
  { href: "/reports", label: NAV_REPORTS },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [{ href: "/owners", label: NAV_OWNERS }];

export function navItemsForAccount(account: Account): NavItem[] {
  if (isAdmin(account)) {
    return ADMIN_NAV_ITEMS;
  }
  return PILL_NAV_ITEMS;
}
