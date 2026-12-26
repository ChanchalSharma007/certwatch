import type { ReactNode } from "react";
import { DiamondIcon } from "@/components/icons/NavIcons";
import { GlassCard } from "@/components/ui/GlassCard";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <GlassCard className="px-5 py-6">
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-ink">
        <DiamondIcon className="h-4 w-4" />
      </div>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </GlassCard>
  );
}
