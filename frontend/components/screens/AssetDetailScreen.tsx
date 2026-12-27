"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { AssetHeading, AssetMetadataCard } from "@/components/screens/asset-metadata-card";
import { EditAssetDrawer } from "@/components/screens/edit-asset-drawer";
import { ReassignDialog } from "@/components/screens/reassign-dialog";
import { RenewDialog } from "@/components/screens/renew-dialog";
import { RenewalHistory } from "@/components/screens/renewal-history";
import {
  isAssetNotFound,
  loadDetail,
  type DetailData,
} from "@/components/screens/asset-detail-data";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { isAdmin } from "@/lib/account-role";
import { RenewIcon } from "@/components/icons/NavIcons";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageTrail } from "@/components/ui/PageTrail";
import { PAGE_TITLE_CLASS } from "@/components/ui/ui-messages";
import { expiryTimingText } from "@/lib/timing";
import { BACK_TO_PROJECT, BACK_TO_PROJECTS } from "@/components/assets/asset-messages";
import {
  ASSET_DETAIL,
  ASSET_NOT_FOUND,
  EDIT_LABEL,
  REASSIGN_LABEL,
  RENEW_LABEL,
  RENEW_TO_RECORD,
} from "@/components/screens/asset-detail-messages";
import {
  ASSET_NOT_FOUND_PREFIX,
  COULD_NOT_LOAD_ASSET,
} from "@/components/screens/load-messages";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import { PROJECTS_HREF, projectAssetsHref } from "@/lib/project-filters";

export function AssetDetailScreen({ assetId }: { assetId: number }) {
  const loader = useCallback(() => loadDetail(assetId), [assetId]);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const notFound = isAssetNotFound(error, ASSET_NOT_FOUND_PREFIX);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  if (isLoading) {
    return <LoadingState />;
  }
  if (!isChecking && !isOnline && data === null) {
    return <OfflineBanner onRetry={() => void retry()} />;
  }
  if (notFound) {
    return <AssetMissing error={error} />;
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

function AssetMissing({ error }: { error: string }) {
  return (
    <div>
      <PageTrail
        backHref={PROJECTS_HREF}
        backLabel={BACK_TO_PROJECTS}
        crumbs={[
          { href: PROJECTS_HREF, label: NAV_PROJECTS },
          { label: ASSET_DETAIL },
        ]}
      />
      <h1 className={`mb-4 ${PAGE_TITLE_CLASS}`}>{ASSET_DETAIL}</h1>
      <Banner
        tone="danger"
        title={ASSET_NOT_FOUND}
        body={error}
        action={
          <Link href={PROJECTS_HREF}>
            <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
          </Link>
        }
      />
    </div>
  );
}

function DetailBody({
  data,
  onReload,
}: {
  data: DetailData;
  onReload: () => Promise<void>;
}) {
  const { asset, renewals } = data;
  const { account } = useAuth();
  const canReassignOwner = isAdmin(signedInAccount(account));
  const [panel, setPanel] = useState<"edit" | "renew" | "reassign" | null>(null);
  const timing = expiryTimingText(asset.days_until_expiry);
  const showBanner = asset.expiry_status !== "OK";
  const projectHref = projectAssetsHref(asset.project_id);

  return (
    <div>
      <PageTrail
        backHref={projectHref}
        backLabel={BACK_TO_PROJECT}
        crumbs={[
          { href: PROJECTS_HREF, label: NAV_PROJECTS },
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
          {canReassignOwner ? (
            <Button variant="secondary" onClick={() => setPanel("reassign")}>
              {REASSIGN_LABEL}
            </Button>
          ) : null}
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
      {panel === "reassign" && canReassignOwner ? (
        <ReassignDialog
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
