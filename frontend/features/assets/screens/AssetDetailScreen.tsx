"use client";

import { useCallback } from "react";
import { AssetDetailActions } from "@/features/assets/components/AssetDetailActions";
import { AssetHeading, AssetMetadataCard } from "@/features/assets/components/AssetMetadataCard";
import { RenewalHistory } from "@/features/assets/components/RenewalHistory";
import { loadDetail, type DetailData } from "@/features/assets/lib/asset-detail-data";
import { isNotFoundMessage } from "@/shared/loading/not-found-message";
import { AssetNotFound } from "@/features/assets/components/AssetNotFound";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { LoadErrorBanner } from "@/shared/loading/LoadErrorBanner";
import { OfflineBanner } from "@/shared/loading/OfflineBanner";
import { useHealth } from "@/shared/providers/HealthProvider";
import { Banner } from "@/shared/ui/Banner";
import { LoadingState } from "@/shared/ui/LoadingState";
import { PageTrail } from "@/shared/ui/PageTrail";
import { expiryTimingText } from "@/features/assets/lib/timing";
import { BACK_TO_PROJECT } from "@/features/assets/asset-messages";
import { RENEW_TO_RECORD } from "@/features/assets/asset-detail-messages";
import {
  ASSET_NOT_FOUND_PREFIX,
  COULD_NOT_LOAD_ASSET,
} from "@/shared/loading/load-messages";
import { NAV_PROJECTS } from "@/shared/config/shell-messages";
import { ROUTES } from "@/shared/config/routes";
import { projectAssetsHref } from "@/shared/domain/project-filters";

export function AssetDetailScreen({ assetId }: { assetId: number }) {
  const loader = useCallback(() => loadDetail(assetId), [assetId]);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const { isOnline, isChecking } = useHealth();
  const notFound = isNotFoundMessage(error, ASSET_NOT_FOUND_PREFIX);
  const retry = useRetry(reload);

  if (isLoading) {
    return <LoadingState />;
  }
  if (!isChecking && !isOnline && data === null) {
    return <OfflineBanner onRetry={() => void retry()} />;
  }
  if (notFound) {
    return <AssetNotFound body={error} />;
  }
  if (error || data === null) {
    return (
      <LoadErrorBanner
        title={COULD_NOT_LOAD_ASSET}
        error={error}
        onRetry={() => void retry()}
      />
    );
  }
  return <DetailBody data={data} onReload={reload} />;
}

function DetailBody({
  data,
  onReload,
}: {
  data: DetailData;
  onReload: () => Promise<void>;
}) {
  const { asset, renewals } = data;
  const timing = expiryTimingText(asset.days_until_expiry);
  const showBanner = asset.expiry_status !== "OK";
  const projectHref = projectAssetsHref(asset.project_id);

  return (
    <div>
      <PageTrail
        backHref={projectHref}
        backLabel={BACK_TO_PROJECT}
        crumbs={[
          { href: ROUTES.projects, label: NAV_PROJECTS },
          { href: projectHref, label: asset.project_name },
          { label: asset.name },
        ]}
      />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <AssetHeading asset={asset} />
        <AssetDetailActions detail={data} onReload={onReload} />
      </div>
      {showBanner ? (
        <div className="mb-4">
          <Banner
            tone={asset.expiry_status === "OVERDUE" ? "danger" : "warning"}
            title={`${timing}. ${RENEW_TO_RECORD}`}
          />
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <AssetMetadataCard asset={asset} />
        <RenewalHistory renewals={renewals} />
      </div>
    </div>
  );
}
