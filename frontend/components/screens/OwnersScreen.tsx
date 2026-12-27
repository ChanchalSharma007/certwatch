"use client";

import { useCallback, useMemo, useState } from "react";
import { OwnerCard } from "@/components/owners/OwnerCard";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { LoadErrorBanner } from "@/components/screens/load-error-banner";
import { OfflineBanner } from "@/components/screens/offline-banner";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { isAdmin } from "@/lib/account-role";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Field";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchOwners } from "@/lib/certwatch-api";
import { ADD_OWNER_PLAIN } from "@/components/forms/form-messages";
import { COULD_NOT_LOAD_OWNERS } from "@/components/screens/load-messages";
import {
  ADD_OWNER,
  NO_OWNERS_BODY,
  NO_OWNERS_TITLE,
  OWNER_COUNT_LABEL,
  OWNERS_SUBTITLE,
  PASSWORD_COPIED,
  SEARCH_OWNERS,
} from "@/components/screens/owners-messages";
import { NAV_OWNERS } from "@/components/shell/shell-messages";
import type { Owner } from "@/types/certwatch";

export function OwnersScreen() {
  const { isOnline, isChecking, refreshHealth } = useHealth();
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const canManageOwners = isAdmin(signedIn);
  const { openAddOwner, openEditOwner } = useOverlay();
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const loader = useCallback(() => fetchOwners(), []);
  const { data, error, isLoading, reload } = useLoadedData(loader);
  const visibleOwners = useMemo(
    () => matchingOwners(data ?? [], query),
    [data, query],
  );

  async function retry() {
    await retryAfterHealth(refreshHealth, reload);
  }

  if (!canManageOwners) {
    return null;
  }

  return (
    <div>
      <PageHeader
        title={NAV_OWNERS}
        subtitle={OWNERS_SUBTITLE}
        actions={
          <Button onClick={openAddOwner} disabled={!isOnline}>
            {ADD_OWNER}
          </Button>
        }
      />
      {!isChecking && !isOnline ? <OfflineBanner onRetry={() => void retry()} /> : null}
      {isLoading ? <LoadingState /> : null}
      {error && (isOnline || isChecking) ? (
        <LoadErrorBanner
          title={COULD_NOT_LOAD_OWNERS}
          error={error}
          onRetry={() => void retry()}
        />
      ) : null}
      {data && data.length === 0 ? (
        <EmptyState
          title={NO_OWNERS_TITLE}
          body={NO_OWNERS_BODY}
          action={<Button onClick={openAddOwner}>{ADD_OWNER_PLAIN}</Button>}
        />
      ) : null}
      {data && data.length > 0 ? (
        <OwnersBoard
          owners={visibleOwners}
          totalCount={data.length}
          query={query}
          onQueryChange={setQuery}
          onEdit={openEditOwner}
          onCopied={() => showToast(PASSWORD_COPIED)}
        />
      ) : null}
    </div>
  );
}

function OwnersBoard({
  owners,
  totalCount,
  query,
  onQueryChange,
  onEdit,
  onCopied,
}: {
  owners: Owner[];
  totalCount: number;
  query: string;
  onQueryChange: (query: string) => void;
  onEdit: (owner: Owner) => void;
  onCopied: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TextInput
          value={query}
          placeholder={SEARCH_OWNERS}
          onChange={(event) => onQueryChange(event.target.value)}
          className="sm:max-w-xs"
        />
        <p className="text-sm text-muted">
          {totalCount} {OWNER_COUNT_LABEL}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {owners.map((owner) => (
          <OwnerCard
            key={owner.id}
            owner={owner}
            onEdit={onEdit}
            onCopied={onCopied}
          />
        ))}
      </div>
    </div>
  );
}

function matchingOwners(owners: Owner[], query: string): Owner[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") {
    return owners;
  }
  return owners.filter((owner) => ownerMatches(owner, needle));
}

function ownerMatches(owner: Owner, needle: string): boolean {
  return (
    owner.name.toLowerCase().includes(needle) ||
    owner.email.toLowerCase().includes(needle)
  );
}
