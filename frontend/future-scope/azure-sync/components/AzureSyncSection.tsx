import type { ComponentType, ReactNode } from "react";
import { GlassCard } from "@/shared/ui/GlassCard";

export type SectionIcon = ComponentType<{ className?: string }>;

export const PANEL_CLASS = "rounded-2xl bg-white/70";

export function AzureSyncSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: SectionIcon;
  children: ReactNode;
}) {
  return (
    <GlassCard className="min-w-0 p-5">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-ink">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-brand">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {children}
    </GlassCard>
  );
}
