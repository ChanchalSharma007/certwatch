import { PROJECT_QUERY_KEY, ROUTES } from "../config/routes.ts";
import { isOneOf } from "./is-one-of.ts";
import { isMissingIdError } from "./missing-id.ts";
import { parsePositiveId } from "./parse-id.ts";
import {
  EXPIRY_STATUSES,
  type ExpiryStatus,
  type ProjectView,
} from "../types/certwatch.ts";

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
  if (isOneOf(EXPIRY_STATUSES, value)) {
    return value;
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
  return `${ROUTES.assets}?${PROJECT_QUERY_KEY}=${projectId}`;
}

export function projectsHref(status: ExpiryStatus | "all" = "all"): string {
  if (status === "all") {
    return ROUTES.projects;
  }
  return `${ROUTES.projects}?status=${status}`;
}
