"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AssetTable } from "@/components/assets/AssetTable";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useHealth } from "@/components/shell/HealthProvider";
import { isAdmin } from "@/lib/account-role";
import { SelectInput } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { detailFromUnknown } from "@/lib/api-error";
import { fetchOwnerReport, fetchOwners } from "@/lib/certwatch-api";
import { assetCountLabel } from "@/lib/dashboard-copy";
import { reportOwnerId, visibleOwnersForAccount } from "@/lib/visible-owners";
import { NO_ASSETS_LIST, NO_ASSETS_TITLE } from "@/components/assets/asset-messages";
import { FIELD_OWNER } from "@/components/forms/form-messages";
import {
  CHECK_CONNECTION,
  COULD_NOT_LOAD_REPORTS,
  OWNER_NOT_FOUND_PREFIX,
} from "@/components/screens/load-messages";
import { NO_OWNERS_TITLE } from "@/components/screens/owners-messages";
import {
  OWNER_NOT_FOUND,
  OWNER_REPORT,
  OWNER_REPORT_EMPTY,
  OWNER_REPORT_SUBTITLE,
} from "@/components/screens/report-messages";
import { NAV_REPORTS } from "@/components/shell/shell-messages";
import type { Account, AssetView, Owner } from "@/types/certwatch";

export function OwnerReportScreen() {
  const searchParams = useSearchParams();
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [assets, setAssets] = useState<AssetView[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const requestedOwnerId = Number(searchParams.get("owner") ?? "");
  const selectedOwner = useMemo(
    () => reportOwnerId(owners, requestedOwnerId, signedIn),
    [owners, requestedOwnerId, signedIn],
  );
  const canPickOwner = isAdmin(signedIn);

  const loadReport = useCallback(async () => {
    return loadVisibleOwnerReport(requestedOwnerId, signedIn);
  }, [requestedOwnerId, signedIn]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await loadReport();
      setOwners(result.owners);
      setAssets(result.assets);
    } catch (caught: unknown) {
      setError(detailFromUnknown(caught, CHECK_CONNECTION));
    } finally {
      setIsLoading(false);
    }
  }, [loadReport]);

  useEffect(() => {
    let isActive = true;
    loadReport()
      .then((result) => {
        if (isActive) {
          setOwners(result.owners);
          setAssets(result.assets);
          setError("");
          setIsLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (isActive) {
          setError(detailFromUnknown(caught, CHECK_CONNECTION));
          setIsLoading(false);
        }
      });
    return () => {
      isActive = false;
    };
  }, [loadReport]);

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  async function changeOwner(ownerId: number) {
    setIsLoading(true);
    setError("");
    try {
      setAssets(await fetchOwnerReport(ownerId));
      window.history.replaceState(null, "", `/reports/owners?owner=${ownerId}`);
    } catch (caught: unknown) {
      setError(detailFromUnknown(caught, CHECK_CONNECTION));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <p className="mb-2 text-sm text-brand">
        <Link href="/reports">{NAV_REPORTS}</Link> / {OWNER_REPORT}
      </p>
      <PageHeader title={OWNER_REPORT} subtitle={OWNER_REPORT_SUBTITLE} />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isChecking || (isOnline && isLoading) ? <LoadingState /> : null}
      {isOnline && error ? (
        <LoadErrorBanner
          title={error.startsWith(OWNER_NOT_FOUND_PREFIX) ? OWNER_NOT_FOUND : COULD_NOT_LOAD_REPORTS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {isOnline && !isLoading && !error && owners.length === 0 ? (
        <EmptyState title={NO_OWNERS_TITLE} body={OWNER_REPORT_EMPTY} />
      ) : null}
      {isOnline && !error && selectedOwner.kind === "owner" ? (
        <div className="space-y-4">
          {canPickOwner ? (
            <label className="block max-w-md text-sm font-medium">
              {FIELD_OWNER}
              <SelectInput
                value={selectedOwner.ownerId}
                onChange={(event) => void changeOwner(Number(event.target.value))}
              >
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name} · {owner.email}
                  </option>
                ))}
              </SelectInput>
            </label>
          ) : null}
          {assets.length === 0 ? (
            <EmptyState title={NO_ASSETS_TITLE} body={NO_ASSETS_LIST} />
          ) : (
            <div className="glass-card p-4">
              <AssetTable assets={assets} />
              <p className="mt-3 text-sm text-muted">{assetCountLabel(assets.length)}</p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

async function loadVisibleOwnerReport(
  requestedOwnerId: number,
  account: Account,
): Promise<{ owners: Owner[]; assets: AssetView[] }> {
  const nextOwners = visibleOwnersForAccount(await fetchOwners(), account);
  const ownerChoice = reportOwnerId(nextOwners, requestedOwnerId, account);
  const nextAssets =
    ownerChoice.kind === "none" ? [] : await fetchOwnerReport(ownerChoice.ownerId);
  return { owners: nextOwners, assets: nextAssets };
}
