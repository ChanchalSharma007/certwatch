"use client";

import { useCallback, useMemo, useState } from "react";
import { OwnerCard } from "@/components/owners/OwnerCard";
import { LoadStatus } from "@/components/screens/load-status";
import { useLoadedData } from "@/components/screens/useLoadedData";
import { useRetry } from "@/components/screens/useRetry";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useHealth } from "@/components/shell/HealthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { isAdmin } from "@/lib/account-role";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchOwners } from "@/lib/certwatch-api";
import { matchingOwners } from "@/lib/owner-search";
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
  const { isOnline, isChecking } = useHealth();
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

  const retry = useRetry(reload);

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
      <LoadStatus
        isChecking={isChecking}
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        errorTitle={COULD_NOT_LOAD_OWNERS}
        onRetry={() => void retry()}
      />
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
