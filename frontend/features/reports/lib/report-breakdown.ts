import { displayGroupLabel, sortEnvironmentCounts } from "./environment-label.ts";
import type { GroupCount, ProjectView } from "../../../shared/types/certwatch.ts";

export type BreakdownRow = {
  key: string;
  label: string;
  count: number;
};

export function environmentBreakdownRows(counts: GroupCount[]): BreakdownRow[] {
  return sortEnvironmentCounts(counts).map(environmentBreakdownRow);
}

export function projectBreakdownRows(projects: ProjectView[]): BreakdownRow[] {
  return [...projects].sort(compareProjectsByName).map(projectBreakdownRow);
}

function environmentBreakdownRow(count: GroupCount): BreakdownRow {
  return {
    key: count.label,
    label: displayGroupLabel(count.label),
    count: count.count,
  };
}

function projectBreakdownRow(project: ProjectView): BreakdownRow {
  return {
    key: String(project.id),
    label: project.name,
    count: project.asset_count,
  };
}

function compareProjectsByName(left: ProjectView, right: ProjectView): number {
  const nameOrder = left.name.localeCompare(right.name);
  if (nameOrder !== 0) {
    return nameOrder;
  }
  return left.id - right.id;
}
