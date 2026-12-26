import { GlassCard } from "@/components/ui/GlassCard";
import { LOADING_LABEL } from "@/components/ui/ui-messages";

export function LoadingState() {
  return (
    <GlassCard className="p-4">
      <p className="mb-3 text-sm text-muted">{LOADING_LABEL}</p>
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-8 animate-pulse rounded-full bg-white/50" />
        ))}
      </div>
    </GlassCard>
  );
}
