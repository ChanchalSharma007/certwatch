import { AssetDetailScreen } from "@/features/assets/screens/AssetDetailScreen";
import { AssetNotFound } from "@/features/assets/components/asset-not-found";
import { ASSET_NOT_FOUND_PREFIX } from "@/shared/loading/load-messages";
import { isMissingIdError } from "@/shared/domain/missing-id";
import { parsePositiveId } from "@/shared/domain/parse-id";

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
    return <AssetNotFound body={`${ASSET_NOT_FOUND_PREFIX} ${assetId}`} />;
  }
  return <AssetDetailScreen assetId={parsedId.assetId} />;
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
