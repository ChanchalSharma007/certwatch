import {
  fetchAsset,
  fetchOwners,
  fetchProjects,
  fetchRenewals,
} from "@/lib/certwatch-api";
import type { AssetView, Owner, ProjectView, Renewal } from "@/types/certwatch";
import { NAV_ASSETS } from "@/components/shell/shell-messages";

export type DetailData = {
  asset: AssetView;
  renewals: Renewal[];
  owners: Owner[];
  projects: ProjectView[];
};

export async function loadDetail(assetId: number): Promise<DetailData> {
  const [asset, renewals, owners, projects] = await Promise.all([
    fetchAsset(assetId),
    fetchRenewals(assetId),
    fetchOwners(),
    fetchProjects(),
  ]);
  return { asset, renewals, owners, projects };
}

export function isAssetNotFound(detail: string, prefix: string): boolean {
  return detail.startsWith(prefix);
}

export function breadcrumbForOrigin(origin?: string): { href: string; label: string } {
  if (origin?.startsWith("project-")) {
    const projectId = origin.slice("project-".length);
    return { href: `/assets?project=${projectId}`, label: NAV_ASSETS };
  }
  return { href: "/assets", label: NAV_ASSETS };
}
