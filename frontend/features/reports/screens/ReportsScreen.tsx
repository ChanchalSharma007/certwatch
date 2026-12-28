"use client";

import { useCallback } from "react";
import { BreakdownCard } from "@/features/reports/components/BreakdownCard";
import { MetricCards } from "@/features/reports/components/MetricCards";
import { LoadStatus } from "@/shared/loading/load-status";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { useHealth } from "@/shared/providers/HealthProvider";
import { PageHeader } from "@/shared/ui/PageHeader";
import { COULD_NOT_LOAD_REPORTS } from "@/shared/loading/load-messages";
import {
  BY_ENVIRONMENT,
  BY_PROJECTS,
  ENVIRONMENT_REPORT,
  PROJECT_REPORT,
  REPORTS_SUBTITLE,
} from "@/features/reports/report-messages";
import { NAV_REPORTS } from "@/shared/config/shell-messages";
import { fetchProjectSummary, fetchSummary } from "@/shared/api/certwatch-api";
import { PROJECTS_HREF } from "@/shared/domain/project-filters";
import {
  environmentBreakdownRows,
  projectBreakdownRows,
} from "@/features/reports/lib/report-breakdown";
import type { AssetSummary, ProjectSummary } from "@/shared/types/certwatch";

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
