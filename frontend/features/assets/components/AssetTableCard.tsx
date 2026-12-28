import type { ReactNode } from "react";
import { AssetTable } from "@/features/assets/components/AssetTable";
import { GlassCard } from "@/shared/ui/GlassCard";
import { assetCountLabel } from "@/shared/domain/dashboard-copy";
import type { AssetView } from "@/shared/types/certwatch";

export function AssetTableCard({
  assets,
  count,
  filters,
}: {
  assets: AssetView[];
  count: number;
  filters?: ReactNode;
}) {
  return (
    <GlassCard className="flex max-h-full min-h-0 flex-col p-4" as="div">
      {filters ? <div className="shrink-0">{filters}</div> : null}
      <AssetTable assets={assets} />
      <p className="mt-3 shrink-0 text-sm text-muted">{assetCountLabel(count)}</p>
    </GlassCard>
  );
}
