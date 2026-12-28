"use client";

import { useCallback, useState } from "react";
import { AssetHeading, AssetMetadataCard } from "@/features/assets/components/AssetMetadataCard";
import { EditAssetDrawer } from "@/features/assets/components/EditAssetDrawer";
import { RenewDialog } from "@/features/assets/components/RenewDialog";
import { RenewalHistory } from "@/features/assets/components/RenewalHistory";
import { loadDetail, type DetailData } from "@/features/assets/lib/asset-detail-data";
import { isNotFoundMessage } from "@/shared/loading/not-found-message";
import { AssetNotFound } from "@/features/assets/components/AssetNotFound";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import { useRetry } from "@/shared/loading/useRetry";
import { LoadErrorBanner } from "@/shared/loading/LoadErrorBanner";
import { OfflineBanner } from "@/shared/loading/OfflineBanner";
import { useHealth } from "@/shared/providers/HealthProvider";
import { RenewIcon } from "@/shared/ui/icons/Icons";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import { LoadingState } from "@/shared/ui/LoadingState";
import { PageTrail } from "@/shared/ui/PageTrail";
import { expiryTimingText } from "@/features/assets/lib/timing";
import { BACK_TO_PROJECT } from "@/features/assets/asset-messages";
import {
  EDIT_LABEL,
  RENEW_LABEL,
  RENEW_TO_RECORD,
} from "@/features/assets/asset-detail-messages";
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
  const [panel, setPanel] = useState<"edit" | "renew" | null>(null);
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
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setPanel("edit")}>
            {EDIT_LABEL}
          </Button>
          <Button onClick={() => setPanel("renew")}>
            <RenewIcon className="mr-1 h-4 w-4" />
            {RENEW_LABEL}
          </Button>
        </div>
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
      {panel === "edit" ? (
        <EditAssetDrawer
          asset={asset}
          onClose={() => setPanel(null)}
          onSaved={async () => {
            setPanel(null);
            await onReload();
          }}
        />
      ) : null}
      {panel === "renew" ? (
        <RenewDialog
          asset={asset}
          onClose={() => setPanel(null)}
          onSaved={async () => {
            setPanel(null);
            await onReload();
          }}
        />
      ) : null}
    </div>
  );
}
