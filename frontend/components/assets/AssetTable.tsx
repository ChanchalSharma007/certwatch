"use client";

import Link from "next/link";
import { EnvironmentBadge, ExpiryBadge } from "@/components/ui/Badge";
import {
  COLUMN_ENVIRONMENT,
  COLUMN_EXPIRY,
  COLUMN_NAME,
  COLUMN_OWNER,
  COLUMN_PROJECT,
  COLUMN_SERVICE,
  COLUMN_STATUS,
  COLUMN_TIMING,
  COLUMN_TYPE,
} from "@/components/assets/asset-messages";
import { ASSET_TYPE_LABELS } from "@/lib/labels";
import { expiryTimingText } from "@/lib/timing";
import type { AssetView } from "@/types/certwatch";

const TIMING_CLASS = {
  OVERDUE: "text-danger",
  DUE_SOON: "text-amber",
  OK: "text-ok",
} as const;

export function AssetTable({
  assets,
  origin = "assets",
}: {
  assets: AssetView[];
  origin?: string;
}) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas text-xs text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">{COLUMN_NAME}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_PROJECT}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_TYPE}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_ENVIRONMENT}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_SERVICE}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_OWNER}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_EXPIRY}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_TIMING}</th>
              <th className="px-3 py-3 font-medium">{COLUMN_STATUS}</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-medium">
                  <Link href={assetHref(asset.id, origin)} className="hover:text-brand">
                    {asset.name}
                  </Link>
                </td>
                <td className="px-3 py-3 text-muted">{asset.project_name}</td>
                <td className="px-3 py-3 text-muted">
                  {ASSET_TYPE_LABELS[asset.asset_type]}
                </td>
                <td className="px-3 py-3">
                  <EnvironmentBadge environment={asset.environment} />
                </td>
                <td className="px-3 py-3 text-muted">{asset.service_name}</td>
                <td className="px-3 py-3">{asset.owner_name}</td>
                <td className="px-3 py-3 text-muted">{asset.expiry_date}</td>
                <td className={`px-3 py-3 ${TIMING_CLASS[asset.expiry_status]}`}>
                  {expiryTimingText(asset.days_until_expiry)}
                </td>
                <td className="px-3 py-3">
                  <ExpiryBadge status={asset.expiry_status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {assets.map((asset) => (
          <Link
            key={asset.id}
            href={assetHref(asset.id, origin)}
            className="glass-card block p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-ink">{asset.name}</p>
              <ExpiryBadge status={asset.expiry_status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {asset.project_name} · {ASSET_TYPE_LABELS[asset.asset_type]} · {asset.owner_name}
            </p>
            <div className="mt-2 flex items-center justify-between text-sm">
              <EnvironmentBadge environment={asset.environment} />
              <span className={TIMING_CLASS[asset.expiry_status]}>
                {expiryTimingText(asset.days_until_expiry)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function assetHref(assetId: number, origin: string): string {
  if (origin === "assets") {
    return `/assets/${assetId}`;
  }
  return `/assets/${assetId}?from=${origin}`;
}
