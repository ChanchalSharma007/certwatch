import { ROUTES } from "../../../shared/config/routes.ts";
import { NAV_PROJECTS } from "../../../shared/config/shell-messages.ts";
import {
  projectAssetsHref,
  type ProjectFilter,
} from "../../../shared/domain/project-filters.ts";
import type { TrailCrumb } from "@/shared/ui/PageTrail";
import {
  AZURE_SYNC_CRUMB_LABEL,
  BACK_TO_PROJECT_ASSETS,
  BACK_TO_PROJECT_LIST,
  PROJECT_ASSETS_CRUMB,
} from "../azure-sync-messages.ts";

export type AzureSyncTrail = {
  backHref: string;
  backLabel: string;
  crumbs: TrailCrumb[];
};

const PROJECTS_CRUMB: TrailCrumb = { href: ROUTES.projects, label: NAV_PROJECTS };
const AZURE_SYNC_CRUMB: TrailCrumb = { label: AZURE_SYNC_CRUMB_LABEL };

export function azureSyncTrail(projectFilter: ProjectFilter): AzureSyncTrail {
  if (projectFilter.kind === "one") {
    return projectTrail(projectFilter.projectId);
  }
  return {
    backHref: ROUTES.projects,
    backLabel: BACK_TO_PROJECT_LIST,
    crumbs: [PROJECTS_CRUMB, AZURE_SYNC_CRUMB],
  };
}

function projectTrail(projectId: number): AzureSyncTrail {
  const projectHref = projectAssetsHref(projectId);
  return {
    backHref: projectHref,
    backLabel: BACK_TO_PROJECT_ASSETS,
    crumbs: [
      PROJECTS_CRUMB,
      { href: projectHref, label: PROJECT_ASSETS_CRUMB },
      AZURE_SYNC_CRUMB,
    ],
  };
}
