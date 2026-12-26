import { GlassCard } from "@/components/ui/GlassCard";
import { LOADING_LABEL } from "@/components/ui/ui-messages";

export function RadarLoadingState() {
  return (
    <div className="grid items-center gap-8 xl:grid-cols-[minmax(220px,0.85fr)_minmax(320px,1.2fr)_minmax(280px,0.9fr)]">
      <div className="space-y-4 py-8">
        <div className="h-24 animate-pulse rounded-[32px] bg-white/50" />
        <div className="h-8 w-40 animate-pulse rounded-full bg-white/50" />
        <div className="h-8 w-52 animate-pulse rounded-full bg-white/50" />
      </div>
      <div className="flex min-h-[320px] items-center justify-center p-6">
        <div className="h-56 w-56 animate-pulse rounded-full bg-white/50" />
      </div>
      <GlassCard className="space-y-3 p-6">
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
        <div className="h-8 animate-pulse rounded-full bg-white/50" />
        <div className="h-8 animate-pulse rounded-full bg-white/50" />
        <div className="h-8 animate-pulse rounded-full bg-white/50" />
      </GlassCard>
    </div>
  );
}
