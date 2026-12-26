"use client";

import { useCallback, type ReactNode } from "react";
import { NextToFixPanel } from "@/components/dashboard/NextToFixPanel";
import { OrbitMap } from "@/components/dashboard/OrbitMap";
import { RadarLoadingState } from "@/components/dashboard/RadarLoadingState";
import { RadarSummary } from "@/components/dashboard/RadarSummary";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { useVisitSeed } from "@/components/screens/useVisitSeed";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { fetchProjectSummary } from "@/lib/certwatch-api";
import { buildOrbitMarks } from "@/lib/orbit-map";
import {
  dueSoonProjects,
  expiredProjects,
  nextFixProject,
  nextUrgentProjects,
  safeProjects,
} from "@/lib/radar-selection";
import { ADD_PROJECT_PLAIN } from "@/components/forms/form-messages";
import {
  NO_ASSETS_DASHBOARD,
  NO_PROJECTS_TITLE,
} from "@/components/dashboard/dashboard-messages";
import { COULD_NOT_LOAD_DASHBOARD } from "@/components/screens/load-messages";
import type { ProjectSummary } from "@/types/certwatch";

export function DashboardScreen() {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const loader = useCallback(() => fetchProjectSummary(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isChecking || (isOnline && isLoading) ? (
        <CenteredRadar>
          <RadarLoadingState />
        </CenteredRadar>
      ) : null}
      {isOnline && error ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_DASHBOARD}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {isOnline && data ? <DashboardBody data={data} /> : null}
    </div>
  );
}

function DashboardBody({ data }: { data: ProjectSummary }) {
  const { openAddProject } = useOverlay();
  const visitSeed = useVisitSeed();

  if (data.total_projects === 0) {
    return (
      <EmptyState
        title={NO_PROJECTS_TITLE}
        body={NO_ASSETS_DASHBOARD}
        action={<Button onClick={openAddProject}>{ADD_PROJECT_PLAIN}</Button>}
      />
    );
  }

  const overdue = expiredProjects(data.projects);
  const dueSoon = dueSoonProjects(data.projects);
  const nextFix = nextFixProject(overdue, dueSoon);
  const featuredId = nextFix.kind === "clear" ? undefined : nextFix.project.id;
  const marks =
    visitSeed === null
      ? []
      : buildOrbitMarks({
          expired: overdue,
          dueSoon,
          safe: safeProjects(data.projects),
          visitSeed,
        });

  return (
    <CenteredRadar>
      <div className="grid items-center gap-8 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.35fr)_minmax(280px,0.85fr)]">
        <div className="flex items-center">
          <RadarSummary summary={data} />
        </div>
        <div className="flex items-center justify-center">
          <OrbitMap marks={marks} />
        </div>
        <div className="flex items-center">
          <div className="w-full">
            <NextToFixPanel
              nextFix={nextFix}
              urgentItems={nextUrgentProjects(overdue, dueSoon, featuredId)}
              totalProjects={data.total_projects}
            />
          </div>
        </div>
      </div>
    </CenteredRadar>
  );
}

function CenteredRadar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 items-center">
      <div className="w-full">{children}</div>
    </div>
  );
}
