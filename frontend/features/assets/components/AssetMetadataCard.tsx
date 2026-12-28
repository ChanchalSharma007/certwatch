import {
  EnvironmentBadge,
  ExpiryBadge,
  LifecycleBadge,
} from "@/shared/ui/Badge";
import { ASSET_TYPE_LABELS } from "@/shared/domain/labels";
import { LIFECYCLE_LABEL } from "@/shared/domain/labels";
import {
  FIELD_EXPIRY,
  FIELD_TYPE,
} from "@/features/assets/asset-form-messages";
import { FIELD_OWNER, FIELD_PROJECT } from "@/shared/forms/form-messages";
import {
  ASSET_METADATA,
  EMPTY_NOTES_MARK,
  FIELD_LIFECYCLE,
  FIELD_NOTES_HEADING,
  FIELD_SERVICE_DETAIL,
} from "@/features/assets/asset-detail-messages";
import { PAGE_TITLE_CLASS } from "@/shared/ui/styles";
import type { AssetView } from "@/shared/types/certwatch";

export function AssetMetadataCard({ asset }: { asset: AssetView }) {
  return (
    <section className="glass-card p-4">
      <h2 className="mb-3 text-sm font-semibold">{ASSET_METADATA}</h2>
      <dl className="space-y-2 text-sm">
        <MetadataRow label={FIELD_TYPE} value={ASSET_TYPE_LABELS[asset.asset_type]} />
        <MetadataRow label={FIELD_PROJECT} value={asset.project_name} />
        <MetadataRow label={FIELD_SERVICE_DETAIL} value={asset.service_name} />
        <MetadataRow label={FIELD_OWNER} value={asset.owner_name} />
        <MetadataRow label={FIELD_EXPIRY} value={asset.expiry_date} />
        <MetadataRow label={FIELD_LIFECYCLE} value={LIFECYCLE_LABEL} />
      </dl>
      <div className="mt-4">
        <p className="text-sm text-muted">{FIELD_NOTES_HEADING}</p>
        <p className="mt-1 text-sm text-ink">{asset.notes || EMPTY_NOTES_MARK}</p>
      </div>
    </section>
  );
}

function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}

export function AssetHeading({ asset }: { asset: AssetView }) {
  return (
    <div>
      <h1 className={`${PAGE_TITLE_CLASS} text-ink`}>{asset.name}</h1>
      <div className="mt-2 flex flex-wrap gap-2">
        <EnvironmentBadge environment={asset.environment} />
        <ExpiryBadge status={asset.expiry_status} />
        <LifecycleBadge />
      </div>
    </div>
  );
}
