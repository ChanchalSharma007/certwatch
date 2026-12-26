"use client";

import { useCallback } from "react";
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
import { ASSETS_SUBTITLE } from "@/components/assets/asset-messages";
import { ADD_PROJECT_PLAIN } from "@/components/forms/form-messages";
import { COULD_NOT_LOAD_PROJECTS } from "@/components/screens/load-messages";
import {
  ADD_PROJECT,
  DUE_SOON_SUBTITLE,
  NO_DUE_SOON_BODY,
  NO_DUE_SOON_TITLE,
  NO_OVERDUE_BODY,
  NO_OVERDUE_TITLE,
  NO_PROJECTS_LIST,
  NO_PROJECTS_TITLE,
  OVERDUE_SUBTITLE,
  PROJECTS_SUBTITLE,
} from "@/components/screens/project-messages";
import {
  NAV_ASSETS,
  NAV_DUE_SOON,
  NAV_OVERDUE,
  NAV_PROJECTS,
} from "@/components/shell/shell-messages";
import type { ExpiryStatus } from "@/types/certwatch";

type TileKind = "assets" | "projects" | "dueSoon" | "overdue";

const COPY: Record<
  TileKind,
  { title: string; subtitle: string; emptyTitle: string; emptyBody: string }
> = {
  assets: {
    title: NAV_ASSETS,
    subtitle: ASSETS_SUBTITLE,
    emptyTitle: NO_PROJECTS_TITLE,
    emptyBody: NO_PROJECTS_LIST,
  },
  projects: {
    title: NAV_PROJECTS,
    subtitle: PROJECTS_SUBTITLE,
    emptyTitle: NO_PROJECTS_TITLE,
    emptyBody: NO_PROJECTS_LIST,
  },
  dueSoon: {
    title: NAV_DUE_SOON,
    subtitle: DUE_SOON_SUBTITLE,
    emptyTitle: NO_DUE_SOON_TITLE,
    emptyBody: NO_DUE_SOON_BODY,
  },
  overdue: {
    title: NAV_OVERDUE,
    subtitle: OVERDUE_SUBTITLE,
    emptyTitle: NO_OVERDUE_TITLE,
    emptyBody: NO_OVERDUE_BODY,
  },
};

const STATUS_FOR_KIND: Record<TileKind, ExpiryStatus | "all"> = {
  assets: "all",
  projects: "all",
  dueSoon: "DUE_SOON",
  overdue: "OVERDUE",
};

export function ProjectTilesScreen({
  kind,
  initialStatus = "all",
}: {
  kind: TileKind;
  initialStatus?: ExpiryStatus | "all";
}) {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const { openAddProject } = useOverlay();
  const loader = useCallback(() => fetchProjects(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const copy = COPY[kind];
  const status = kind === "assets" ? initialStatus : STATUS_FOR_KIND[kind];
  const visibleProjects = data ? filterProjectsByStatus(data, status) : [];

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div>
      <PageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        actions={
          kind === "projects" || kind === "assets" ? (
            <Button onClick={openAddProject} disabled={!isOnline}>
              {ADD_PROJECT}
            </Button>
          ) : null
        }
      />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isOnline && kind === "overdue" && visibleProjects.length > 0 ? (
        <div className="mb-4">
          <Banner tone="danger" title={overdueBannerText(visibleProjects.length)} />
        </div>
      ) : null}
      {isChecking || (isOnline && isLoading) ? <LoadingState /> : null}
      {isOnline && error ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_PROJECTS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {isOnline && data && visibleProjects.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          body={copy.emptyBody}
          action={
            kind === "projects" || kind === "assets" ? (
              <Button onClick={openAddProject}>{ADD_PROJECT_PLAIN}</Button>
            ) : null
          }
        />
      ) : null}
      {isOnline && visibleProjects.length > 0 ? (
        <div>
          <ProjectTiles projects={visibleProjects} status={status} />
          <p className="mt-3 text-sm text-muted">{projectCountLabel(visibleProjects.length)}</p>
        </div>
      ) : null}
    </div>
  );
}
