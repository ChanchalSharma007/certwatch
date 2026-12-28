import type { ExpiryStatus } from "../types/certwatch.ts";

const PROJECT_NEEDS_ACTION = "project needs action";
const PROJECTS_NEED_ACTION = "projects need action";
export const START_THERE = "Start there.";
export const ALL_SAFE = "All projects are safe.";
const ALL_ITEMS_SAFE = "All items are safe.";
export const NO_PROJECTS = "No projects to watch yet.";
export const VIEW_ALL_PREFIX = "View all";
const VIEW_ALL_PROJECT = "project";
export const VIEW_ALL_PROJECTS = "projects";
const ACTION_ITEM_SINGULAR = "item needs attention";
const ACTION_ITEM_PLURAL = "items need attention";

export function radarHeadline(
  projectsNeedingAction: number,
  totalProjects: number,
): string {
  if (totalProjects === 0) {
    return NO_PROJECTS;
  }
  if (projectsNeedingAction > 0) {
    return `${actionHeadlineCount(projectsNeedingAction)}. ${START_THERE}`;
  }
  return ALL_SAFE;
}

export function viewAllProjectsLabel(totalProjects: number): string {
  const noun = totalProjects === 1 ? VIEW_ALL_PROJECT : VIEW_ALL_PROJECTS;
  return `${VIEW_ALL_PREFIX} ${totalProjects} ${noun}`;
}

export function projectActionText(project: {
  action_status: ExpiryStatus;
  overdue_count: number;
  due_soon_count: number;
}): string {
  if (project.action_status === "OVERDUE") {
    return actionItemText(project.overdue_count);
  }
  if (project.action_status === "DUE_SOON") {
    return actionItemText(project.due_soon_count);
  }
  return ALL_ITEMS_SAFE;
}

function actionHeadlineCount(projectsNeedingAction: number): string {
  if (projectsNeedingAction === 1) {
    return `1 ${PROJECT_NEEDS_ACTION}`;
  }
  return `${projectsNeedingAction} ${PROJECTS_NEED_ACTION}`;
}

function actionItemText(count: number): string {
  if (count === 1) {
    return `1 ${ACTION_ITEM_SINGULAR}`;
  }
  return `${count} ${ACTION_ITEM_PLURAL}`;
}
