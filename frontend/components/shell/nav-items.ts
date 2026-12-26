import {
  NAV_OWNERS,
  NAV_PROJECTS,
  NAV_RADAR,
  NAV_REPORTS,
} from "@/components/shell/shell-messages";
import { PROJECTS_HREF } from "@/lib/project-filters";

export type NavItem = {
  href: string;
  label: string;
};

export { isActivePath } from "@/lib/active-path";

export const PILL_NAV_ITEMS: NavItem[] = [
  { href: "/", label: NAV_RADAR },
  { href: PROJECTS_HREF, label: NAV_PROJECTS },
  { href: "/owners", label: NAV_OWNERS },
  { href: "/reports", label: NAV_REPORTS },
];
