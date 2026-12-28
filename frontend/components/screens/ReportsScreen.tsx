"use client";

import { useCallback } from "react";
import { BreakdownCard } from "@/components/dashboard/BreakdownCard";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { LoadStatus } from "@/components/screens/load-status";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { useRetry } from "@/components/screens/useRetry";
import { useHealth } from "@/components/shell/HealthProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { BY_ENVIRONMENT, BY_PROJECTS } from "@/components/dashboard/dashboard-messages";
import { COULD_NOT_LOAD_REPORTS } from "@/components/screens/load-messages";
import {
  ENVIRONMENT_REPORT,
  PROJECT_REPORT,
  REPORTS_SUBTITLE,
} from "@/components/screens/report-messages";
import { NAV_REPORTS } from "@/components/shell/shell-messages";
import { fetchProjectSummary, fetchSummary } from "@/lib/certwatch-api";
import { PROJECTS_HREF } from "@/lib/project-filters";
import {
  environmentBreakdownRows,
  projectBreakdownRows,
} from "@/lib/report-breakdown";
import type { AssetSummary, ProjectSummary } from "@/types/certwatch";

type ReportsOverview = {
  assetSummary: AssetSummary;
  projectSummary: ProjectSummary;
};

export function ReportsScreen() {
  const { isOnline, isChecking } = useHealth();
  const loader = useCallback(() => loadReportsOverview(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const retry = useRetry(reload);

  return (
    <div>
      <PageHeader title={NAV_REPORTS} subtitle={REPORTS_SUBTITLE} />
      <LoadStatus
        isChecking={isChecking}
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        errorTitle={COULD_NOT_LOAD_REPORTS}
        onRetry={() => void retry()}
      />
      {data ? <ReportsBody overview={data} /> : null}
    </div>
  );
}

function ReportsBody({ overview }: { overview: ReportsOverview }) {
  return (
    <div className="space-y-4">
      <MetricCards summary={overview.projectSummary} />
      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownCard
          title={BY_ENVIRONMENT}
          actionHref="/reports/environments"
          actionLabel={ENVIRONMENT_REPORT}
          rows={environmentBreakdownRows(
            overview.assetSummary.counts_by_environment,
          )}
        />
        <BreakdownCard
          title={BY_PROJECTS}
          actionHref={PROJECTS_HREF}
          actionLabel={PROJECT_REPORT}
          rows={projectBreakdownRows(overview.projectSummary.projects)}
        />
      </div>
    </div>
  );
}

async function loadReportsOverview(): Promise<ReportsOverview> {
  const [assetSummary, projectSummary] = await Promise.all([
    fetchSummary(),
    fetchProjectSummary(),
  ]);
  return { assetSummary, projectSummary };
}
