"use client";

import { useRouter } from "next/navigation";
import { azureSyncHref } from "@/shared/config/routes";
import { Button } from "@/shared/ui/Button";
import { InfoIcon, RenewIcon } from "@/shared/ui/icons/Icons";
import { HOW_AZURE_SYNC_WORKS, SYNC_NOW } from "@/future-scope/azure-sync/azure-sync-messages";
import { useAzureSync } from "@/future-scope/azure-sync/hooks/useAzureSync";
import {
  DISMISS_SYNC_ERROR,
  SYNC_FAILED,
  SYNCING,
} from "@/future-scope/azure-sync/sync-mock-messages";

export function AzureSyncActions({
  projectId,
  isAvailable,
  onSynced,
}: {
  projectId: number;
  isAvailable: boolean;
  onSynced: () => Promise<void>;
}) {
  const { isSyncing, syncError, startSync, dismissSyncError } = useAzureSync(
    projectId,
    onSynced,
  );

  return (
    <div className="relative flex items-center gap-1">
      <Button
        variant="secondary"
        onClick={() => void startSync()}
        disabled={!isAvailable || isSyncing}
      >
        <RenewIcon
          className={`mr-1.5 h-4 w-4 ${isSyncing ? "animate-spin motion-reduce:animate-none" : ""}`}
        />
        {isSyncing ? SYNCING : SYNC_NOW}
      </Button>
      <AzureSyncInfoButton projectId={projectId} />
      {syncError ? <SyncErrorAlert message={syncError} onDismiss={dismissSyncError} /> : null}
    </div>
  );
}

function SyncErrorAlert({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="absolute left-0 top-full z-20 mt-2 w-72 rounded-2xl bg-danger-soft px-3 py-2 text-sm text-danger shadow-lg sm:left-auto sm:right-0"
    >
      <p className="font-semibold">{SYNC_FAILED}</p>
      <p className="break-words">{message}</p>
      <button type="button" onClick={onDismiss} className="mt-1 font-semibold underline">
        {DISMISS_SYNC_ERROR}
      </button>
    </div>
  );
}

function AzureSyncInfoButton({ projectId }: { projectId: number }) {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label={HOW_AZURE_SYNC_WORKS}
      className="group relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white bg-white/70 text-ink transition hover:bg-white"
      onClick={() => router.push(azureSyncHref(projectId))}
    >
      <InfoIcon className="h-5 w-5" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-full z-10 mt-1 hidden whitespace-nowrap rounded-full bg-ink px-2 py-1 text-[11px] font-medium text-white group-hover:block group-focus-visible:block"
      >
        {HOW_AZURE_SYNC_WORKS}
      </span>
    </button>
  );
}
