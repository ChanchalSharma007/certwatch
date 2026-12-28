"use client";

import { useCallback } from "react";
import { ProjectStatusFilters } from "@/features/projects/components/ProjectStatusFilters";
import { ProjectTiles } from "@/features/projects/components/ProjectTiles";
import { LoadStatus } from "@/shared/loading/load-status";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { useHealth } from "@/shared/providers/HealthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { fetchProjects } from "@/shared/api/certwatch-api";
import { overdueBannerText, projectCountLabel } from "@/shared/domain/dashboard-copy";
import { filterProjectsByStatus } from "@/shared/domain/project-filters";
import { ADD_PROJECT_PLAIN } from "@/shared/forms/form-messages";
import { COULD_NOT_LOAD_PROJECTS } from "@/shared/loading/load-messages";
import {
  ADD_PROJECT,
  NO_DUE_SOON_BODY,
  NO_DUE_SOON_TITLE,
  NO_OVERDUE_BODY,
  NO_OVERDUE_TITLE,
  NO_PROJECTS_LIST,
  NO_PROJECTS_TITLE,
  NO_SAFE_BODY,
  NO_SAFE_TITLE,
  PROJECTS_SUBTITLE,
} from "@/features/projects/project-messages";
import { NAV_PROJECTS } from "@/shared/config/shell-messages";
import type { ExpiryStatus, ProjectView } from "@/shared/types/certwatch";

const EMPTY_PROJECTS_COPY = {
  title: NO_PROJECTS_TITLE,
  body: NO_PROJECTS_LIST,
  showAddProject: true,
};

const FILTER_EMPTY_COPY: Record<
  ExpiryStatus,
  { title: string; body: string; showAddProject: boolean }
> = {
  OK: { title: NO_SAFE_TITLE, body: NO_SAFE_BODY, showAddProject: false },
  DUE_SOON: { title: NO_DUE_SOON_TITLE, body: NO_DUE_SOON_BODY, showAddProject: false },
  OVERDUE: { title: NO_OVERDUE_TITLE, body: NO_OVERDUE_BODY, showAddProject: false },
};

export function ProjectTilesScreen({
  initialStatus = "all",
}: {
  initialStatus?: ExpiryStatus | "all";
}) {
  const { isOnline, isChecking } = useHealth();
  const { openAddProject } = useOverlay();
  const loader = useCallback(() => fetchProjects(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const visibleProjects = data ? filterProjectsByStatus(data, initialStatus) : [];

  const retry = useRetry(reload);

  return (
    <div>
      <PageHeader
        title={NAV_PROJECTS}
        subtitle={PROJECTS_SUBTITLE}
        actions={
          <Button onClick={openAddProject} disabled={!isOnline}>
            {ADD_PROJECT}
          </Button>
        }
      />
      <ProjectStatusFilters status={initialStatus} />
      <LoadStatus
        isChecking={isChecking}
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        errorTitle={COULD_NOT_LOAD_PROJECTS}
        onRetry={() => void retry()}
        afterOffline={
          initialStatus === "OVERDUE" && visibleProjects.length > 0 ? (
            <div className="mb-4">
              <Banner tone="danger" title={overdueBannerText(visibleProjects.length)} />
            </div>
          ) : null
        }
      />
      {data && visibleProjects.length === 0 ? (
        <ProjectEmptyState
          projects={data}
          status={initialStatus}
          onAddProject={openAddProject}
        />
      ) : null}
      {visibleProjects.length > 0 ? (
        <div>
          <ProjectTiles projects={visibleProjects} />
          <p className="mt-3 text-sm text-muted">{projectCountLabel(visibleProjects.length)}</p>
        </div>
      ) : null}
    </div>
  );
}

function ProjectEmptyState({
  projects,
  status,
  onAddProject,
}: {
  projects: ProjectView[];
  status: ExpiryStatus | "all";
  onAddProject: () => void;
}) {
  const emptyCopy = emptyCopyFor(projects, status);
  return (
    <EmptyState
      title={emptyCopy.title}
      body={emptyCopy.body}
      action={
        emptyCopy.showAddProject ? (
          <Button onClick={onAddProject}>{ADD_PROJECT_PLAIN}</Button>
        ) : null
      }
    />
  );
}

function emptyCopyFor(
  projects: ProjectView[],
  status: ExpiryStatus | "all",
): { title: string; body: string; showAddProject: boolean } {
  if (projects.length === 0 || status === "all") {
    return EMPTY_PROJECTS_COPY;
  }
  return FILTER_EMPTY_COPY[status];
}
