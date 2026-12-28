"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { AssetFilterBar } from "@/features/assets/components/AssetFilterBar";
import { AssetTableCard } from "@/features/assets/components/AssetTableCard";
import { AzureSyncActions } from "@/future-scope/azure-sync/components/AzureSyncActions";
import { ReassignProjectDialog } from "@/features/projects/components/ReassignProjectDialog";
import { REASSIGN_PROJECT } from "@/features/projects/reassign-project-messages";
import { LoadStatus } from "@/shared/loading/LoadStatus";
import { isNotFoundMessage } from "@/shared/loading/not-found-message";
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
import { ROUTES } from "@/shared/config/routes";
import {
  ADD_ASSET,
  BACK_TO_PROJECTS,
  PROJECT_ASSETS_SUBTITLE,
  PROJECT_NOT_FOUND,
} from "@/features/assets/asset-messages";
import { NO_ASSETS_LIST, NO_ASSETS_TITLE } from "@/shared/ui/ui-messages";
import { ADD_ASSET_PLAIN } from "@/features/assets/asset-form-messages";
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
          backHref={ROUTES.projects}
          backLabel={BACK_TO_PROJECTS}
          crumbs={[
            { href: ROUTES.projects, label: NAV_PROJECTS },
            { label: data?.project.name ?? NAV_PROJECTS },
          ]}
        />
        <PageHeader
          title={data?.project.name ?? NAV_PROJECTS}
          subtitle={PROJECT_ASSETS_SUBTITLE}
          actions={
            <>
              <AzureSyncActions
                projectId={projectId}
                isAvailable={isOnline && data !== null}
                onSynced={reload}
              />
              <div className="flex flex-wrap gap-2">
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
              </div>
            </>
          }
        />
        <LoadStatus
          isChecking={isChecking}
          isOnline={isOnline}
          isLoading={isLoading}
          error={error}
          errorTitle={
            isNotFoundMessage(error, PROJECT_NOT_FOUND_PREFIX)
              ? PROJECT_NOT_FOUND
              : COULD_NOT_LOAD_ASSETS
          }
          onRetry={() => void retry()}
          errorAction={
            <Link href={ROUTES.projects}>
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
              <AssetFilterBar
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
            router.push(ROUTES.projects);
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
