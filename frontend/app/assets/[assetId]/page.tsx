import Link from "next/link";
import { Suspense } from "react";
import { AssetDetailScreen } from "@/components/screens/AssetDetailScreen";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { PAGE_TITLE_CLASS } from "@/components/ui/ui-messages";
import {
  ASSET_DETAIL,
  ASSET_NOT_FOUND,
} from "@/components/screens/asset-detail-messages";
import { BACK_TO_PROJECTS } from "@/components/assets/asset-messages";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import { PROJECTS_HREF } from "@/lib/project-filters";
import { ASSET_NOT_FOUND_PREFIX } from "@/components/screens/load-messages";
import { isMissingIdError } from "@/lib/missing-id";
import { parsePositiveId } from "@/lib/parse-id";

type AssetIdRead =
  | { kind: "ok"; assetId: number }
  | { kind: "missing" };

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ assetId: string }>;
}) {
  const { assetId } = await params;
  const parsedId = readAssetId(assetId);
  if (parsedId.kind === "missing") {
    return <MissingAssetPage assetId={assetId} />;
  }
  return (
    <Suspense fallback={<LoadingState />}>
      <AssetDetailScreen assetId={parsedId.assetId} />
    </Suspense>
  );
}

function readAssetId(assetId: string): AssetIdRead {
  try {
    return { kind: "ok", assetId: parsePositiveId(assetId) };
  } catch (error: unknown) {
    if (isMissingIdError(error)) {
      return { kind: "missing" };
    }
    throw error;
  }
}

function MissingAssetPage({ assetId }: { assetId: string }) {
  return (
    <div>
      <p className="mb-2 text-sm text-brand">
        <Link href={PROJECTS_HREF}>{NAV_PROJECTS}</Link> / {ASSET_DETAIL}
      </p>
      <h1 className={`mb-4 ${PAGE_TITLE_CLASS}`}>{ASSET_DETAIL}</h1>
      <Banner
        tone="danger"
        title={ASSET_NOT_FOUND}
        body={`${ASSET_NOT_FOUND_PREFIX} ${assetId}`}
        action={
          <Link href={PROJECTS_HREF}>
            <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
          </Link>
        }
      />
    </div>
  );
}
