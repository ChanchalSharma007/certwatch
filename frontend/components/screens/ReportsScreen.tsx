"use client";

import { useCallback } from "react";
import { BreakdownCard } from "@/components/dashboard/BreakdownCard";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchSummary } from "@/lib/certwatch-api";
import { BY_ENVIRONMENT, BY_OWNER } from "@/components/dashboard/dashboard-messages";
import { COULD_NOT_LOAD_REPORTS } from "@/components/screens/load-messages";
import {
  ENVIRONMENT_REPORT,
  OWNER_REPORT,
  REPORTS_SUBTITLE,
} from "@/components/screens/report-messages";
import { NAV_REPORTS } from "@/components/shell/shell-messages";

export function ReportsScreen() {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const loader = useCallback(() => fetchSummary(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div>
      <PageHeader title={NAV_REPORTS} subtitle={REPORTS_SUBTITLE} />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isChecking || (isOnline && isLoading) ? <LoadingState /> : null}
      {isOnline && error ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_REPORTS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {isOnline && data ? (
        <div className="space-y-4">
          <MetricCards summary={data} />
          <div className="grid gap-4 lg:grid-cols-2">
            <BreakdownCard
              title={BY_ENVIRONMENT}
              actionHref="/reports/environments"
              actionLabel={ENVIRONMENT_REPORT}
              rows={data.counts_by_environment}
            />
            <BreakdownCard
              title={BY_OWNER}
              actionHref="/reports/owners"
              actionLabel={OWNER_REPORT}
              rows={data.counts_by_owner}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
