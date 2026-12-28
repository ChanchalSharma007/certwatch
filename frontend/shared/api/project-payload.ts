import type { Project, ProjectSummary, ProjectView } from "../types/certwatch.ts";
import {
  asRecord,
  readArray,
  readExpiryStatus,
  readNumber,
  readString,
} from "./payload-readers.ts";

export function parseProjects(payload: unknown): ProjectView[] {
  return readArray(payload).map(parseProjectView);
}

export function parseProjectView(payload: unknown): ProjectView {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    owner_id: readNumber(body, "owner_id"),
    owner_name: readString(body, "owner_name"),
    asset_count: readNumber(body, "asset_count"),
    overdue_count: readNumber(body, "overdue_count"),
    due_soon_count: readNumber(body, "due_soon_count"),
    ok_count: readNumber(body, "ok_count"),
    action_status: readExpiryStatus(body.action_status),
  };
}

export function parseProject(payload: unknown): Project {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    owner_id: readNumber(body, "owner_id"),
  };
}

export function parseProjectSummary(payload: unknown): ProjectSummary {
  const body = asRecord(payload);
  return {
    total_projects: readNumber(body, "total_projects"),
    projects_needing_action: readNumber(body, "projects_needing_action"),
    overdue_project_count: readNumber(body, "overdue_project_count"),
    due_soon_project_count: readNumber(body, "due_soon_project_count"),
    ok_project_count: readNumber(body, "ok_project_count"),
    projects: parseProjects(body.projects),
  };
}
