"use client";

import { useCallback, type ReactNode } from "react";
import { NextToFixPanel } from "@/features/dashboard/components/NextToFixPanel";
import { OrbitMap } from "@/features/dashboard/components/OrbitMap";
import { RadarLoadingState } from "@/features/dashboard/components/RadarLoadingState";
import { RadarSummary } from "@/features/dashboard/components/RadarSummary";
import { LoadStatus } from "@/shared/loading/LoadStatus";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { useVisitSeed } from "@/features/dashboard/hooks/useVisitSeed";
import { useHealth } from "@/shared/providers/HealthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { fetchProjectSummary } from "@/shared/api/certwatch-api";
import { buildOrbitMarks } from "@/features/dashboard/lib/orbit-map";
import {
  dueSoonProjects,
  expiredProjects,
  nextFixProject,
  nextUrgentProjects,
  safeProjects,
} from "@/features/dashboard/lib/radar-selection";
import { ADD_PROJECT_PLAIN } from "@/shared/forms/form-messages";
import {
  NO_PROJECTS_DASHBOARD_BODY,
  NO_PROJECTS_TITLE,
} from "@/features/dashboard/dashboard-messages";
import { COULD_NOT_LOAD_DASHBOARD } from "@/shared/loading/load-messages";
import type { ProjectSummary } from "@/shared/types/certwatch";

export function DashboardScreen() {
  const { isOnline, isChecking } = useHealth();
  const loader = useCallback(() => fetchProjectSummary(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const retry = useRetry(reload);

  return (
    <div className="flex flex-1 flex-col gap-4">
      <LoadStatus
        isChecking={isChecking}
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        errorTitle={COULD_NOT_LOAD_DASHBOARD}
        onRetry={() => void retry()}
        loading={
          <CenteredRadar>
            <RadarLoadingState />
          </CenteredRadar>
        }
      />
      {data ? <DashboardBody data={data} /> : null}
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
        body={NO_PROJECTS_DASHBOARD_BODY}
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
