import type { ProjectView } from "../../../shared/types/certwatch.ts";

export function byMostOverdue(left: ProjectView, right: ProjectView): number {
  return right.overdue_count - left.overdue_count;
}

export function byMostDueSoon(left: ProjectView, right: ProjectView): number {
  return right.due_soon_count - left.due_soon_count;
}
