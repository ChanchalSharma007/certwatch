import type { ReactNode } from "react";
import { Banner, RetryButton } from "@/shared/ui/Banner";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";

export function LoadErrorBanner({
  title,
  error,
  onRetry,
  action,
}: {
  title: string;
  error: string;
  onRetry: () => void;
  action?: ReactNode;
}) {
  return (
    <Banner
      tone="danger"
      title={title}
      body={error || CHECK_CONNECTION}
      action={action ?? <RetryButton onRetry={onRetry} />}
    />
  );
}
