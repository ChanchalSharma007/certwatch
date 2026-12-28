import { fetchAsset, fetchRenewals } from "@/shared/api/certwatch-api";
import type { AssetView, Renewal } from "@/shared/types/certwatch";

export type DetailData = {
  asset: AssetView;
  renewals: Renewal[];
};

export async function loadDetail(assetId: number): Promise<DetailData> {
  const [asset, renewals] = await Promise.all([
    fetchAsset(assetId),
    fetchRenewals(assetId),
  ]);
  return { asset, renewals };
}

export function isAssetNotFound(detail: string, prefix: string): boolean {
  return detail.startsWith(prefix);
}
