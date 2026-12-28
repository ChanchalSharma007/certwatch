"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { AssetFiltersWithStatus } from "@/features/assets/components/AssetFilters";
import { AssetTableCard } from "@/features/assets/components/AssetTableCard";
import { ReassignProjectDialog } from "@/features/projects/components/reassign-project-dialog";
import { REASSIGN_PROJECT } from "@/features/projects/reassign-project-messages";
import { LoadStatus } from "@/shared/loading/load-status";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { useHealth } from "@/shared/providers/HealthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PageTrail } from "@/shared/ui/PageTrail";
import {
  EMPTY_ASSET_FILTERS,
  filterAssets,
  type AssetFilterState,
} from "@/features/assets/lib/asset-filters";
import { fetchProject, fetchProjectAssets } from "@/shared/api/certwatch-api";
import { PROJECTS_HREF } from "@/shared/domain/project-filters";
import {
  ADD_ASSET,
  BACK_TO_PROJECTS,
  PROJECT_ASSETS_SUBTITLE,
  PROJECT_NOT_FOUND,
} from "@/features/assets/asset-messages";
import { NO_ASSETS_LIST, NO_ASSETS_TITLE } from "@/shared/ui/ui-messages";
import { ADD_ASSET_PLAIN } from "@/shared/forms/form-messages";
import {
  COULD_NOT_LOAD_ASSETS,
  PROJECT_NOT_FOUND_PREFIX,
} from "@/shared/loading/load-messages";
import { NAV_PROJECTS } from "@/shared/config/shell-messages";
import type { AssetView, ProjectView } from "@/shared/types/certwatch";

type ProjectAssetsData = {
  project: ProjectView;
  assets: AssetView[];
};

export function AssetListScreen({ projectId }: { projectId: number }) {
  const router = useRouter();
  const { isOnline, isChecking } = useHealth();
  const { openAddAsset } = useOverlay();
  const loader = useCallback(() => loadProjectAssets(projectId), [projectId]);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const [filters, setFilters] = useState<AssetFilterState>(EMPTY_ASSET_FILTERS);
  const [isReassigning, setIsReassigning] = useState(false);
  const visibleAssets = useMemo(
    () => (data ? filterAssets(data.assets, filters) : []),
    [data, filters],
  );

  const retry = useRetry(reload);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0">
        <PageTrail
          backHref={PROJECTS_HREF}
          backLabel={BACK_TO_PROJECTS}
          crumbs={[
            { href: PROJECTS_HREF, label: NAV_PROJECTS },
            { label: data?.project.name ?? NAV_PROJECTS },
          ]}
        />
        <PageHeader
          title={data?.project.name ?? NAV_PROJECTS}
          subtitle={PROJECT_ASSETS_SUBTITLE}
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsReassigning(true)}
                disabled={!isOnline || data === null}
              >
                {REASSIGN_PROJECT}
              </Button>
              <Button onClick={openAddAsset} disabled={!isOnline}>
                {ADD_ASSET}
              </Button>
            </>
          }
        />
        <LoadStatus
          isChecking={isChecking}
          isOnline={isOnline}
          isLoading={isLoading}
          error={error}
          errorTitle={
            error.startsWith(PROJECT_NOT_FOUND_PREFIX)
              ? PROJECT_NOT_FOUND
              : COULD_NOT_LOAD_ASSETS
          }
          onRetry={() => void retry()}
          errorAction={
            <Link href={PROJECTS_HREF}>
              <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
            </Link>
          }
        />
        {data && data.assets.length === 0 ? (
          <EmptyState
            title={NO_ASSETS_TITLE}
            body={NO_ASSETS_LIST}
            action={<Button onClick={openAddAsset}>{ADD_ASSET_PLAIN}</Button>}
          />
        ) : null}
      </div>
      {data && data.assets.length > 0 ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <AssetTableCard
            assets={visibleAssets}
            count={visibleAssets.length}
            filters={
              <AssetFiltersWithStatus
                assets={data.assets}
                filters={filters}
                onChange={setFilters}
              />
            }
          />
        </div>
      ) : null}
      {isReassigning && data !== null ? (
        <ReassignProjectDialog
          project={data.project}
          onClose={() => setIsReassigning(false)}
          onReassigned={() => {
            setIsReassigning(false);
            router.push(PROJECTS_HREF);
          }}
        />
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
