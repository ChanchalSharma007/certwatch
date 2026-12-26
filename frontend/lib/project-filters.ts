import { isMissingIdError } from "./missing-id.ts";
import { parsePositiveId } from "./parse-id.ts";
import type { ExpiryStatus, ProjectView } from "@/types/certwatch";

export const PROJECTS_HREF = "/projects";

export type ProjectFilter =
  | { kind: "all" }
  | { kind: "one"; projectId: number };

export function readProjectFilter(value: string | undefined): ProjectFilter {
  if (value === undefined) {
    return { kind: "all" };
  }
  try {
    return { kind: "one", projectId: parsePositiveId(value) };
  } catch (error: unknown) {
    if (isMissingIdError(error)) {
      return { kind: "all" };
    }
    throw error;
  }
}

export function filterProjectsByStatus(
  projects: ProjectView[],
  status: ExpiryStatus | "all",
): ProjectView[] {
  if (status === "all") {
    return projects;
  }
  return projects.filter((project) => project.action_status === status);
}

export function projectAssetsHref(
  projectId: number,
  status: ExpiryStatus | "all" = "all",
): string {
  if (status === "all") {
    return `/assets?project=${projectId}`;
  }
  return `/assets?project=${projectId}&status=${status}`;
}

export function projectsHref(status: ExpiryStatus | "all" = "all"): string {
  if (status === "all") {
    return PROJECTS_HREF;
  }
  return `${PROJECTS_HREF}?status=${status}`;
}
