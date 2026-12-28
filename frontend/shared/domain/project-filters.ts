import { isMissingIdError } from "./missing-id.ts";
import { parsePositiveId } from "./parse-id.ts";
import {
  EXPIRY_STATUSES,
  type ExpiryStatus,
  type ProjectView,
} from "../types/certwatch.ts";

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

export function parseExpiryStatus(
  value: string | undefined,
): ExpiryStatus | "all" {
  if ((EXPIRY_STATUSES as readonly string[]).includes(value ?? "")) {
    return value as ExpiryStatus;
  }
  return "all";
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

export function projectAssetsHref(projectId: number): string {
  return `/assets?project=${projectId}`;
}

export function projectsHref(status: ExpiryStatus | "all" = "all"): string {
  if (status === "all") {
    return PROJECTS_HREF;
  }
  return `${PROJECTS_HREF}?status=${status}`;
}
