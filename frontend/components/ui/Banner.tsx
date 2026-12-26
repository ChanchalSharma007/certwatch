import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { RETRY_LABEL } from "@/components/ui/ui-messages";

type BannerTone = "info" | "warning" | "danger" | "success";

const TONE_CLASS: Record<BannerTone, string> = {
  info: "bg-teal/70 text-ink",
  warning: "bg-amber-soft/80 text-ink",
  danger: "bg-danger-soft/80 text-ink",
  success: "bg-ok-soft/80 text-ink",
};

const TITLE_CLASS: Record<BannerTone, string> = {
  info: "text-ink",
  warning: "text-amber",
  danger: "text-danger",
  success: "text-ok",
};

export function Banner({
  tone,
  title,
  body,
  action,
}: {
  tone: BannerTone;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`glass-card px-4 py-3 ${TONE_CLASS[tone]}`}>
      <p className={`text-sm font-semibold ${TITLE_CLASS[tone]}`}>{title}</p>
      {body ? <p className="mt-1 text-sm text-muted">{body}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <Button variant="secondary" onClick={onRetry}>
      {RETRY_LABEL}
    </Button>
  );
}
