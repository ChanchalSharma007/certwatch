import { filterProjectsByStatus } from "../../../shared/domain/project-filters.ts";
import type { ProjectView } from "../../../shared/types/certwatch.ts";
import { byMostDueSoon, byMostOverdue } from "./project-sort.ts";

const URGENT_LIST_LIMIT = 4;

export type NextFix =
  | { kind: "expired"; project: ProjectView }
  | { kind: "dueSoon"; project: ProjectView }
  | { kind: "clear" };

export function nextFixProject(
  expired: ProjectView[],
  dueSoon: ProjectView[],
): NextFix {
  const featuredExpired = mostOverdueProject(expired);
  if (featuredExpired !== undefined) {
    return { kind: "expired", project: featuredExpired };
  }
  const featuredDueSoon = mostDueSoonProject(dueSoon);
  if (featuredDueSoon !== undefined) {
    return { kind: "dueSoon", project: featuredDueSoon };
  }
  return { kind: "clear" };
}

export function nextUrgentProjects(
  expired: ProjectView[],
  dueSoon: ProjectView[],
  featuredId: number | undefined,
): ProjectView[] {
  const remainingExpired = expired
    .filter((project) => project.id !== featuredId)
    .sort(byMostOverdue);
  const remainingDueSoon = dueSoon
    .filter((project) => project.id !== featuredId)
    .sort(byMostDueSoon);
  return [...remainingExpired, ...remainingDueSoon].slice(0, URGENT_LIST_LIMIT);
}

export function expiredProjects(projects: ProjectView[]): ProjectView[] {
  return filterProjectsByStatus(projects, "OVERDUE");
}

export function dueSoonProjects(projects: ProjectView[]): ProjectView[] {
  return filterProjectsByStatus(projects, "DUE_SOON");
}

export function safeProjects(projects: ProjectView[]): ProjectView[] {
  return filterProjectsByStatus(projects, "OK");
}

function mostOverdueProject(expired: ProjectView[]): ProjectView | undefined {
  return [...expired].sort(byMostOverdue)[0];
}

function mostDueSoonProject(dueSoon: ProjectView[]): ProjectView | undefined {
  return [...dueSoon].sort(byMostDueSoon)[0];
}

