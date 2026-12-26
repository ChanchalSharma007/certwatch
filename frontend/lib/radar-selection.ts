import type { ProjectView } from "../types/certwatch.ts";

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
  return projects.filter((project) => project.action_status === "OVERDUE");
}

export function dueSoonProjects(projects: ProjectView[]): ProjectView[] {
  return projects.filter((project) => project.action_status === "DUE_SOON");
}

export function safeProjects(projects: ProjectView[]): ProjectView[] {
  return projects.filter((project) => project.action_status === "OK");
}

function mostOverdueProject(expired: ProjectView[]): ProjectView | undefined {
  return [...expired].sort(byMostOverdue)[0];
}

function mostDueSoonProject(dueSoon: ProjectView[]): ProjectView | undefined {
  return [...dueSoon].sort(byMostDueSoon)[0];
}

function byMostOverdue(left: ProjectView, right: ProjectView): number {
  return right.overdue_count - left.overdue_count;
}

function byMostDueSoon(left: ProjectView, right: ProjectView): number {
  return right.due_soon_count - left.due_soon_count;
}
