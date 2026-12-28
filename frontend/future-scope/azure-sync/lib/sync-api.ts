import { apiPost } from "@/shared/api/api-client";
import { projectPath } from "@/shared/api/api-paths";
import {
  parseSyncSummary,
  type SyncSummary,
} from "@/future-scope/azure-sync/lib/sync-summary";

const AZURE_SYNC_SEGMENT = "azure-sync";

export async function syncProjectFromVault(projectId: number): Promise<SyncSummary> {
  return parseSyncSummary(await apiPost(`${projectPath(projectId)}/${AZURE_SYNC_SEGMENT}`));
}
