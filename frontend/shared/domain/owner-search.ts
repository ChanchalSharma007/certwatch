import type { Owner } from "@/shared/types/certwatch";

export function ownersAvailableForHandover(
  owners: Owner[],
  currentOwnerId: number | null,
): Owner[] {
  return owners.filter((owner) => owner.id !== currentOwnerId);
}

export function matchingOwners(owners: Owner[], query: string): Owner[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") {
    return owners;
  }
  return owners.filter((owner) => ownerMatchesQuery(owner, needle));
}

function ownerMatchesQuery(owner: Owner, needle: string): boolean {
  return [owner.name, owner.email].some((value) =>
    value.toLowerCase().includes(needle),
  );
}
