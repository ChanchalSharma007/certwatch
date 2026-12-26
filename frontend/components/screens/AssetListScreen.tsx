"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AssetFiltersWithStatus } from "@/components/assets/AssetFilters";
import { AssetTable } from "@/components/assets/AssetTable";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  EMPTY_ASSET_FILTERS,
  filterAssets,
  type AssetFilterState,
} from "@/lib/asset-filters";
import { assetCountLabel } from "@/lib/dashboard-copy";
import { fetchProject, fetchProjectAssets } from "@/lib/certwatch-api";
import { projectsHref } from "@/lib/project-filters";
import {
  ADD_ASSET,
  BACK_TO_PROJECTS,
  NO_ASSETS_LIST,
  NO_ASSETS_TITLE,
  PROJECT_ASSETS_SUBTITLE,
  PROJECT_NOT_FOUND,
} from "@/components/assets/asset-messages";
import { ADD_ASSET_PLAIN } from "@/components/forms/form-messages";
import {
  COULD_NOT_LOAD_ASSETS,
  PROJECT_NOT_FOUND_PREFIX,
} from "@/components/screens/load-messages";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import type { AssetView, ExpiryStatus, ProjectView } from "@/types/certwatch";

type ProjectAssetsData = {
  project: ProjectView;
  assets: AssetView[];
};

export function AssetListScreen({
  projectId,
  initialExpiryStatus = "all",
}: {
  projectId: number;
  initialExpiryStatus?: ExpiryStatus | "all";
}) {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const { openAddAsset } = useOverlay();
  const loader = useCallback(() => loadProjectAssets(projectId), [projectId]);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const [filters, setFilters] = useState<AssetFilterState>({
    ...EMPTY_ASSET_FILTERS,
    expiryStatus: initialExpiryStatus,
  });
  const visibleAssets = useMemo(
    () => (data ? filterAssets(data.assets, filters) : []),
    [data, filters],
  );
  const projectsListHref = projectsHref(initialExpiryStatus);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div>
      <p className="mb-2 text-sm text-brand">
        <Link href={projectsListHref}>{NAV_PROJECTS}</Link> / {data?.project.name ?? NAV_PROJECTS}
      </p>
      <PageHeader
        title={data?.project.name ?? NAV_PROJECTS}
        subtitle={PROJECT_ASSETS_SUBTITLE}
        actions={
          <Button onClick={openAddAsset} disabled={!isOnline}>
            {ADD_ASSET}
          </Button>
        }
      />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isLoading ? <LoadingState /> : null}
      {error && (isOnline || isChecking) ? (
        <LoadErrorBanner
          title={error.startsWith(PROJECT_NOT_FOUND_PREFIX) ? PROJECT_NOT_FOUND : COULD_NOT_LOAD_ASSETS}
          error={error}
          onRetry={() => void retry()}
          action={
            <Link href={projectsListHref}>
              <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
            </Link>
          }
        />
      ) : null}
      {data && data.assets.length === 0 ? (
        <EmptyState
          title={NO_ASSETS_TITLE}
          body={NO_ASSETS_LIST}
          action={<Button onClick={openAddAsset}>{ADD_ASSET_PLAIN}</Button>}
        />
      ) : null}
      {data && data.assets.length > 0 ? (
        <GlassCard className="p-4" as="div">
          <AssetFiltersWithStatus
            assets={data.assets}
            filters={filters}
            onChange={setFilters}
          />
          <AssetTable assets={visibleAssets} origin={`project-${projectId}`} />
          <p className="mt-3 text-sm text-muted">{assetCountLabel(visibleAssets.length)}</p>
        </GlassCard>
      ) : null}
    </div>
  );
}

async function loadProjectAssets(projectId: number): Promise<ProjectAssetsData> {
  const [project, assets] = await Promise.all([
    fetchProject(projectId),
    fetchProjectAssets(projectId),
  ]);
  return { project, assets };
}
