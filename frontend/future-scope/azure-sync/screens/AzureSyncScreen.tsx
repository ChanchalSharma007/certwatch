import { AssetSourceSection } from "@/future-scope/azure-sync/components/AssetSourceSection";
import { ItemOutcomeSection } from "@/future-scope/azure-sync/components/ItemOutcomeSection";
import { SyncFlowSection } from "@/future-scope/azure-sync/components/SyncFlowSection";
import { SyncSecuritySection } from "@/future-scope/azure-sync/components/SyncSecuritySection";
import { VaultSetupSection } from "@/future-scope/azure-sync/components/VaultSetupSection";
import { azureSyncTrail } from "@/future-scope/azure-sync/lib/azure-sync-trail";
import {
  AZURE_SYNC_SUBTITLE,
  AZURE_SYNC_TITLE,
  PLANNED_FEATURE,
} from "@/future-scope/azure-sync/azure-sync-messages";
import type { ProjectFilter } from "@/shared/domain/project-filters";
import { Badge } from "@/shared/ui/Badge";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PageTrail } from "@/shared/ui/PageTrail";

export function AzureSyncScreen({ projectFilter }: { projectFilter: ProjectFilter }) {
  return (
    <div>
      <PageTrail {...azureSyncTrail(projectFilter)} />
      <PageHeader
        title={AZURE_SYNC_TITLE}
        subtitle={AZURE_SYNC_SUBTITLE}
        actions={
          <div className="flex items-center">
            <Badge tone="dueSoon">{PLANNED_FEATURE}</Badge>
          </div>
        }
      />
      <div className="space-y-4">
        <VaultSetupSection />
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
          <SyncFlowSection />
          <ItemOutcomeSection />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <AssetSourceSection />
          <SyncSecuritySection />
        </div>
      </div>
    </div>
  );
}
