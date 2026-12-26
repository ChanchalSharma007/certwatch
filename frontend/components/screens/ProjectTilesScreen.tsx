"use client";

import { useCallback } from "react";
import { ProjectStatusFilters } from "@/components/projects/ProjectStatusFilters";
import { ProjectTiles } from "@/components/projects/ProjectTiles";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchProjects } from "@/lib/certwatch-api";
import { overdueBannerText, projectCountLabel } from "@/lib/dashboard-copy";
import { filterProjectsByStatus } from "@/lib/project-filters";
import { ADD_PROJECT_PLAIN } from "@/components/forms/form-messages";
import { COULD_NOT_LOAD_PROJECTS } from "@/components/screens/load-messages";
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
} from "@/components/screens/project-messages";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import type { ExpiryStatus, ProjectView } from "@/types/certwatch";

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
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const { openAddProject } = useOverlay();
  const loader = useCallback(() => fetchProjects(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const visibleProjects = data ? filterProjectsByStatus(data, initialStatus) : [];

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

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
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {initialStatus === "OVERDUE" && visibleProjects.length > 0 ? (
        <div className="mb-4">
          <Banner tone="danger" title={overdueBannerText(visibleProjects.length)} />
        </div>
      ) : null}
      {isLoading ? <LoadingState /> : null}
      {error && (isOnline || isChecking) ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_PROJECTS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {data && visibleProjects.length === 0 ? (
        <ProjectEmptyState
          projects={data}
          status={initialStatus}
          onAddProject={openAddProject}
        />
      ) : null}
      {visibleProjects.length > 0 ? (
        <div>
          <ProjectTiles projects={visibleProjects} status={initialStatus} />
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
