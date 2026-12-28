import { PencilIcon } from "@/shared/ui/icons/Icons";
import {
  AzureSyncSection,
  PANEL_CLASS,
} from "@/future-scope/azure-sync/components/AzureSyncSection";
import {
  ASSET_DETAIL_SOURCES,
  SOURCES_TITLE,
  type AssetDetailSource,
} from "@/future-scope/azure-sync/azure-sync-messages";

export function AssetSourceSection() {
  return (
    <AzureSyncSection title={SOURCES_TITLE} icon={PencilIcon}>
      <dl className="space-y-2">
        {ASSET_DETAIL_SOURCES.map((entry) => (
          <AssetSourceRow key={entry.detail} entry={entry} />
        ))}
      </dl>
    </AzureSyncSection>
  );
}

function AssetSourceRow({ entry }: { entry: AssetDetailSource }) {
  return (
    <div
      className={`${PANEL_CLASS} flex flex-col gap-1 px-3 py-2 text-sm sm:flex-row sm:items-center sm:gap-3`}
    >
      <dt className="font-semibold text-ink sm:w-40 sm:shrink-0">{entry.detail}</dt>
      <dd className="text-muted">{entry.source}</dd>
    </div>
  );
}
