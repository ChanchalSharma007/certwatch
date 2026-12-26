"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { isAdmin } from "@/lib/account-role";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchOwners } from "@/lib/certwatch-api";
import { visibleOwnersForAccount } from "@/lib/visible-owners";
import { ADD_OWNER_PLAIN, FIELD_EMAIL, FIELD_NAME } from "@/components/forms/form-messages";
import { COULD_NOT_LOAD_OWNERS } from "@/components/screens/load-messages";
import {
  ADD_OWNER,
  NO_OWNERS_BODY,
  NO_OWNERS_TITLE,
  OWNER_ROW_MARKER,
  OWNERS_SUBTITLE,
} from "@/components/screens/owners-messages";
import { NAV_OWNERS } from "@/components/shell/shell-messages";

export function OwnersScreen() {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const canManageOwners = isAdmin(signedIn);
  const { openAddOwner } = useOverlay();
  const loader = useCallback(() => fetchOwners(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const visibleOwners = data ? visibleOwnersForAccount(data, signedIn) : [];

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  return (
    <div>
      <PageHeader
        title={NAV_OWNERS}
        subtitle={OWNERS_SUBTITLE}
        actions={
          canManageOwners ? (
            <Button onClick={openAddOwner} disabled={!isOnline}>
              {ADD_OWNER}
            </Button>
          ) : null
        }
      />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isChecking || (isOnline && isLoading) ? <LoadingState /> : null}
      {isOnline && error ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_OWNERS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {isOnline && data && visibleOwners.length === 0 ? (
        <EmptyState
          title={NO_OWNERS_TITLE}
          body={NO_OWNERS_BODY}
          action={
            canManageOwners ? (
              <Button onClick={openAddOwner}>{ADD_OWNER_PLAIN}</Button>
            ) : null
          }
        />
      ) : null}
      {isOnline && visibleOwners.length > 0 ? (
        <div className="glass-card overflow-hidden">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{FIELD_NAME}</th>
                <th className="px-4 py-3 font-medium">{FIELD_EMAIL}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {visibleOwners.map((owner) => (
                <tr key={owner.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/reports/owners?owner=${owner.id}`} className="hover:text-brand">
                      {owner.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{owner.email}</td>
                  <td className="px-4 py-3 text-right text-muted">{OWNER_ROW_MARKER}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
