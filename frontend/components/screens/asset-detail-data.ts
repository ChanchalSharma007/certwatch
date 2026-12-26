import { fetchAsset, fetchRenewals } from "@/lib/certwatch-api";
import type { AssetView, Renewal } from "@/types/certwatch";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import { PROJECTS_HREF } from "@/lib/project-filters";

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

export function breadcrumbForOrigin(origin?: string): { href: string; label: string } {
  if (origin?.startsWith("project-")) {
    const projectId = origin.slice("project-".length);
    return { href: `/assets?project=${projectId}`, label: NAV_PROJECTS };
  }
  return { href: PROJECTS_HREF, label: NAV_PROJECTS };
}
