"use client";

import { useState } from "react";
import { syncProjectFromVault } from "@/future-scope/azure-sync/lib/sync-api";
import { syncSummaryText } from "@/future-scope/azure-sync/lib/sync-summary";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import { useSaving } from "@/shared/forms/useSaving";
import { useToast } from "@/shared/providers/ToastProvider";

export function useAzureSync(projectId: number, onSynced: () => Promise<void>) {
  const { showToast } = useToast();
  const { isSaving, runSaving } = useSaving();
  const [syncError, setSyncError] = useState("");

  async function startSync() {
    setSyncError("");
    await runSaving(() => submitOrReport(syncAndAnnounce, onSynced, setSyncError));
  }

  async function syncAndAnnounce() {
    const summary = await syncProjectFromVault(projectId);
    showToast(syncSummaryText(summary));
  }

  return {
    isSyncing: isSaving,
    syncError,
    startSync,
    dismissSyncError: () => setSyncError(""),
  };
}
