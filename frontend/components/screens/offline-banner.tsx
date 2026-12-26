import { RetryButton } from "@/components/ui/Banner";
import { Banner } from "@/components/ui/Banner";
import { API_OFFLINE, API_OFFLINE_BODY } from "@/components/screens/load-messages";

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
