import { RetryButton } from "@/shared/ui/Banner";
import { Banner } from "@/shared/ui/Banner";
import { API_OFFLINE, API_OFFLINE_BODY } from "@/shared/loading/load-messages";

export function OfflineBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <Banner
      tone="danger"
      title={API_OFFLINE}
      body={API_OFFLINE_BODY}
      action={<RetryButton onRetry={onRetry} />}
    />
  );
}
