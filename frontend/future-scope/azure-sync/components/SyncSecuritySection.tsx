import { CheckIcon, EyeOffIcon } from "@/shared/ui/icons/Icons";
import {
  AzureSyncSection,
  PANEL_CLASS,
} from "@/future-scope/azure-sync/components/AzureSyncSection";
import { SECURITY_POINTS, SECURITY_TITLE } from "@/future-scope/azure-sync/azure-sync-messages";

export function SyncSecuritySection() {
  return (
    <AzureSyncSection title={SECURITY_TITLE} icon={EyeOffIcon}>
      <ul className="space-y-2">
        {SECURITY_POINTS.map((point) => (
          <li
            key={point}
            className={`${PANEL_CLASS} flex items-start gap-2 px-3 py-2.5 text-sm text-ink`}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </AzureSyncSection>
  );
}
