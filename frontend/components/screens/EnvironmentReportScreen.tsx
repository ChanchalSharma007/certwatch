"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AssetTable } from "@/components/assets/AssetTable";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { detailFromUnknown } from "@/lib/api-error";
import { fetchEnvironmentReport } from "@/lib/certwatch-api";
import { assetCountLabel } from "@/lib/dashboard-copy";
import { ENVIRONMENT_LABELS } from "@/lib/labels";
import { NO_ASSETS_LIST, NO_ASSETS_TITLE } from "@/components/assets/asset-messages";
import {
  CHECK_CONNECTION,
  COULD_NOT_LOAD_REPORTS,
} from "@/components/screens/load-messages";
import {
  ENVIRONMENT_REPORT,
  ENVIRONMENT_REPORT_SUBTITLE,
} from "@/components/screens/report-messages";
import { NAV_REPORTS } from "@/components/shell/shell-messages";
import { ENVIRONMENTS, type AssetView, type Environment } from "@/types/certwatch";

export function EnvironmentReportScreen({
  initialEnvironment = "prod",
}: {
  initialEnvironment?: Environment;
}) {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const [environment, setEnvironment] = useState<Environment>(initialEnvironment);
  const [assets, setAssets] = useState<AssetView[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setAssets(await fetchEnvironmentReport(environment));
    } catch (caught: unknown) {
      setError(detailFromUnknown(caught, CHECK_CONNECTION));
    } finally {
      setIsLoading(false);
    }
  }, [environment]);

  useEffect(() => {
    let isActive = true;
    fetchEnvironmentReport(environment)
      .then((nextAssets) => {
        if (isActive) {
          setAssets(nextAssets);
          setError("");
          setIsLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (isActive) {
          setError(detailFromUnknown(caught, CHECK_CONNECTION));
          setIsLoading(false);
        }
      });
    return () => {
      isActive = false;
    };
  }, [environment]);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0">
        <p className="mb-2 text-sm text-brand">
          <Link href="/reports">{NAV_REPORTS}</Link> / {ENVIRONMENT_REPORT}
        </p>
        <PageHeader title={ENVIRONMENT_REPORT} subtitle={ENVIRONMENT_REPORT_SUBTITLE} />
        <div className="mb-4 flex gap-2">
          {ENVIRONMENTS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setEnvironment(value);
                setIsLoading(true);
              }}
              className={`rounded-md px-3 py-1.5 text-sm ${
                environment === value
                  ? "bg-brand text-white"
                  : "border border-line bg-surface text-ink"
              }`}
            >
              {ENVIRONMENT_LABELS[value]}
            </button>
          ))}
        </div>
        {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
        {isLoading ? <LoadingState /> : null}
        {error && (isOnline || isChecking) ? (
          <LoadErrorBanner
            title={COULD_NOT_LOAD_REPORTS}
            error={error}
            onRetry={() => void retry()}
          />
        ) : null}
        {!isLoading && !error && assets.length === 0 ? (
          <EmptyState title={NO_ASSETS_TITLE} body={NO_ASSETS_LIST} />
        ) : null}
      </div>
      {!error && assets.length > 0 ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="glass-card flex max-h-full min-h-0 flex-col p-4">
            <AssetTable assets={assets} />
            <p className="mt-3 shrink-0 text-sm text-muted">{assetCountLabel(assets.length)}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
