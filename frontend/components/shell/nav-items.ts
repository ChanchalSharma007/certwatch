import {
  NAV_ASSETS,
  NAV_RADAR,
  NAV_DUE_SOON,
  NAV_OVERDUE,
  NAV_OWNERS,
  NAV_PROJECTS,
  NAV_REPORTS,
} from "@/components/shell/shell-messages";

export type NavItem = {
  href: string;
  label: string;
};

export const PILL_NAV_ITEMS: NavItem[] = [
  { href: "/", label: NAV_RADAR },
  { href: "/assets", label: NAV_ASSETS },
  { href: "/projects", label: NAV_PROJECTS },
  { href: "/due-soon", label: NAV_DUE_SOON },
  { href: "/overdue", label: NAV_OVERDUE },
  { href: "/owners", label: NAV_OWNERS },
  { href: "/reports", label: NAV_REPORTS },
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
