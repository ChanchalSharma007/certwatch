import type { Owner } from "@/shared/types/certwatch";
import { containsText } from "./contains-text.ts";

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
  return containsText([owner.name, owner.email], needle);
}
