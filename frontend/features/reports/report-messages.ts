import { DUE_SOON_DAYS } from "../../shared/domain/business-rules.ts";

export const ENVIRONMENT_REPORT = "Environment report";
export const PROJECT_REPORT = "Project report";
export const REPORTS_SUBTITLE =
  "Current project counts by expiry, with assets grouped by environment and project.";
export const ENVIRONMENT_REPORT_SUBTITLE =
  "Review production first, then QA and development.";
export const ENVIRONMENT_NOT_FOUND = "Environment not found";
export const BY_ENVIRONMENT = "By environment";
export const BY_PROJECTS = "By projects";
export const TOTAL_PROJECTS = "Total Projects";
export const OVERDUE_LABEL = "Overdue";
export const DUE_SOON_LABEL = "Due soon";
export const SAFE_LABEL = "Safe";
export const TOTAL_PROJECTS_HINT = "All watched projects";
export const OVERDUE_HINT = "Has an item past expiry";
export const DUE_SOON_HINT = `Has an item due within ${DUE_SOON_DAYS} days`;
export const SAFE_HINT = `Every item more than ${DUE_SOON_DAYS} days out`;
