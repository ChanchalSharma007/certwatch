"use client";

import { Button } from "@/shared/ui/Button";
import { Field, SelectInput } from "@/shared/ui/Field";
import {
  ADD_OWNER_BUTTON,
  FIELD_OWNER,
  NEED_OWNER_FIRST,
  NO_OWNERS_AVAILABLE,
} from "@/shared/forms/form-messages";
import type { Owner } from "@/shared/types/certwatch";

export function OwnerSelectField({
  owners,
  selectedOwnerId,
  lockedOwnerId,
  hasOwners,
  onOwnerChange,
  onAddOwner,
}: {
  owners: Owner[];
  selectedOwnerId: string;
  lockedOwnerId: number | null;
  hasOwners: boolean;
  onOwnerChange: (ownerId: string) => void;
  onAddOwner: (() => void) | null;
}) {
  if (lockedOwnerId !== null) {
    return null;
  }
  return (
    <>
      <Field
        label={FIELD_OWNER}
        hint={hasOwners ? undefined : NEED_OWNER_FIRST}
      >
        <SelectInput
          value={selectedOwnerId}
          disabled={!hasOwners}
          onChange={(event) => onOwnerChange(event.target.value)}
        >
          {hasOwners ? (
            owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} · {owner.email}
              </option>
            ))
          ) : (
            <option value="">{NO_OWNERS_AVAILABLE}</option>
          )}
        </SelectInput>
      </Field>
      {!hasOwners && onAddOwner ? (
        <Button variant="secondary" onClick={onAddOwner}>
          {ADD_OWNER_BUTTON}
        </Button>
      ) : null}
    </>
  );
}
