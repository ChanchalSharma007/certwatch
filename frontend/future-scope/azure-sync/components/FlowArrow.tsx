import { BackIcon } from "@/shared/ui/icons/Icons";

export function FlowArrow({ className = "" }: { className?: string }) {
  return (
    <BackIcon
      className={`h-4 w-4 shrink-0 -rotate-90 text-muted sm:rotate-180 ${className}`}
    />
  );
}
