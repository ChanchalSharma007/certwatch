"use client";

import { FormError } from "@/shared/forms/FormError";
import { Button } from "@/shared/ui/Button";
import { Field, TextInput } from "@/shared/ui/Field";
import { CANCEL_LABEL } from "@/shared/ui/ui-messages";
import {
  CHOOSE_OWNER,
  CONTINUE_LABEL,
  NO_MATCHING_OWNERS,
  NO_OTHER_OWNERS,
  SEARCH_OWNERS,
} from "@/features/projects/reassign-project-messages";
import type { Owner } from "@/shared/types/certwatch";

export function ReassignOwnerPicker({
  query,
  owners,
  visibleOwners,
  selectedOwnerId,
  submitError,
  onQueryChange,
  onSelect,
  onClose,
  onContinue,
}: {
  query: string;
  owners: Owner[];
  visibleOwners: Owner[];
  selectedOwnerId: number | null;
  submitError: string;
  onQueryChange: (query: string) => void;
  onSelect: (ownerId: number) => void;
  onClose: () => void;
  onContinue: () => void;
}) {
  if (owners.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">{submitError || NO_OTHER_OWNERS}</p>
        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            {CANCEL_LABEL}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <Field label={SEARCH_OWNERS} hint={CHOOSE_OWNER}>
        <TextInput
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </Field>
      <OwnerChoices
        owners={visibleOwners}
        selectedOwnerId={selectedOwnerId}
        onSelect={onSelect}
      />
      {submitError ? <FormError message={submitError} /> : null}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          {CANCEL_LABEL}
        </Button>
        <Button disabled={selectedOwnerId === null} onClick={onContinue}>
          {CONTINUE_LABEL}
        </Button>
      </div>
    </div>
  );
}

function OwnerChoices({
  owners,
  selectedOwnerId,
  onSelect,
}: {
  owners: Owner[];
  selectedOwnerId: number | null;
  onSelect: (ownerId: number) => void;
}) {
  if (owners.length === 0) {
    return <p className="text-sm text-muted">{NO_MATCHING_OWNERS}</p>;
  }
  return (
    <ul className="max-h-56 space-y-2 overflow-y-auto">
      {owners.map((owner) => (
        <li key={owner.id}>
          <button
            type="button"
            className={ownerChoiceClass(owner.id === selectedOwnerId)}
            onClick={() => onSelect(owner.id)}
          >
            <span className="block font-medium text-ink">{owner.name}</span>
            <span className="block text-xs text-muted">{owner.email}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ownerChoiceClass(isSelected: boolean): string {
  const selectedClass = isSelected
    ? "border-ink bg-teal"
    : "border-white bg-white/70";
  return `w-full rounded-2xl border px-3 py-2 text-left ${selectedClass}`;
}
