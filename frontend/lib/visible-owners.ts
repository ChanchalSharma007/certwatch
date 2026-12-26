import { ROLE_ADMIN, type Account, type Owner } from "../types/certwatch.ts";

export type ReportOwnerChoice =
  | { kind: "none" }
  | { kind: "owner"; ownerId: number };

export function visibleOwnersForAccount(
  owners: Owner[],
  account: Account,
): Owner[] {
  if (account.role === ROLE_ADMIN) {
    return owners;
  }
  if (account.owner_id === null) {
    return [];
  }
  return owners.filter((owner) => owner.id === account.owner_id);
}

export function reportOwnerId(
  owners: Owner[],
  requestedOwnerId: number,
  account: Account,
): ReportOwnerChoice {
  if (account.role !== ROLE_ADMIN) {
    return ownerChoice(account.owner_id);
  }
  const visibleOwners = visibleOwnersForAccount(owners, account);
  if (visibleOwners.some((owner) => owner.id === requestedOwnerId)) {
    return { kind: "owner", ownerId: requestedOwnerId };
  }
  return ownerChoice(visibleOwners[0]?.id ?? null);
}

function ownerChoice(ownerId: number | null): ReportOwnerChoice {
  if (ownerId === null) {
    return { kind: "none" };
  }
  return { kind: "owner", ownerId };
}
