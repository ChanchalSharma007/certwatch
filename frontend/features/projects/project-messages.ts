import { DUE_SOON_DAYS } from "../../shared/domain/business-rules.ts";

export const ADD_PROJECT = "+ Add project";
export const PROJECTS_SUBTITLE = "Every project you can watch, with its current action status.";
export const FILTER_STATUS_LABEL = "Project status";
export const FILTER_ALL = "All";
export const FILTER_SAFE = "Safe";
export const FILTER_DUE_SOON = "Due soon";
export const FILTER_OVERDUE = "Overdue";
export const NO_PROJECTS_TITLE = "No projects yet.";
export const NO_PROJECTS_LIST = "Add a project, then place keys and certificates in it.";
export const NO_SAFE_TITLE = "No safe projects.";
export const NO_SAFE_BODY = `Projects appear here when every item is more than ${DUE_SOON_DAYS} days from expiry.`;
export const NO_DUE_SOON_TITLE = "No due-soon projects.";
export const NO_DUE_SOON_BODY =
  `Projects appear here when an item expires within ${DUE_SOON_DAYS} days.`;
export const NO_OVERDUE_TITLE = "No overdue projects.";
export const NO_OVERDUE_BODY = "No tracked projects have an item past its expiry date.";
