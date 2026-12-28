"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AssetTableCard } from "@/features/assets/components/AssetTableCard";
import { LoadStatus } from "@/shared/loading/load-status";
import { useRetry } from "@/shared/loading/useRetry";
import { useHealth } from "@/shared/providers/HealthProvider";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { detailFromUnknown } from "@/shared/api/api-error";
import { fetchEnvironmentReport } from "@/shared/api/certwatch-api";
import { ENVIRONMENT_LABELS } from "@/shared/domain/labels";
import { NO_ASSETS_LIST, NO_ASSETS_TITLE } from "@/shared/ui/ui-messages";
import {
  CHECK_CONNECTION,
  COULD_NOT_LOAD_REPORTS,
} from "@/shared/loading/load-messages";
import {
  ENVIRONMENT_REPORT,
  ENVIRONMENT_REPORT_SUBTITLE,
} from "@/features/reports/report-messages";
import { NAV_REPORTS } from "@/shared/config/shell-messages";
import { ENVIRONMENTS, type AssetView, type Environment } from "@/shared/types/certwatch";

export function EnvironmentReportScreen({
  initialEnvironment = "prod",
}: {
  initialEnvironment?: Environment;
}) {
  const { isOnline, isChecking } = useHealth();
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

  const retry = useRetry(reload);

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
        <LoadStatus
          isChecking={isChecking}
          isOnline={isOnline}
          isLoading={isLoading}
          error={error}
          errorTitle={COULD_NOT_LOAD_REPORTS}
          onRetry={() => void retry()}
        />
        {!isLoading && !error && assets.length === 0 ? (
          <EmptyState title={NO_ASSETS_TITLE} body={NO_ASSETS_LIST} />
        ) : null}
      </div>
      {!error && assets.length > 0 ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <AssetTableCard assets={assets} count={assets.length} />
        </div>
      ) : null}
    </div>
  );
}
