"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, SelectInput, TextInput } from "@/components/ui/Field";
import {
  ADD_OWNER_PLAIN,
  FIELD_OWNER,
  FIELD_PROJECT,
  NEED_OWNER_FIRST,
  NO_OWNERS_AVAILABLE,
  PLACEHOLDER_PROJECT_NAME,
  SAVE_PROJECT,
} from "@/components/forms/form-messages";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";
import type { Owner, ProjectCreate } from "@/types/certwatch";

export function ProjectForm({
  owners,
  lockedOwnerId,
  submitError,
  onCancel,
  onAddOwner,
  onSubmit,
}: {
  owners: Owner[];
  lockedOwnerId: number | null;
  submitError: string;
  onCancel: () => void;
  onAddOwner: (() => void) | null;
  onSubmit: (payload: ProjectCreate) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState(String(lockedOwnerId ?? owners[0]?.id ?? ""));
  const [isSaving, setIsSaving] = useState(false);
  const needsOwnerPicker = lockedOwnerId === null;
  const hasOwners = lockedOwnerId !== null || owners.length > 0;
  const selectedOwnerId = ownerId || String(owners[0]?.id ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasOwners) {
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit(projectPayload(name, lockedOwnerId, selectedOwnerId));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label={FIELD_PROJECT} error={submitError || undefined}>
        <TextInput
          value={name}
          placeholder={PLACEHOLDER_PROJECT_NAME}
          hasError={submitError !== ""}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      {needsOwnerPicker ? (
        <Field label={FIELD_OWNER} hint={hasOwners ? undefined : NEED_OWNER_FIRST}>
          <SelectInput
            value={selectedOwnerId}
            disabled={!hasOwners}
            onChange={(event) => setOwnerId(event.target.value)}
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
      ) : null}
      {needsOwnerPicker && !hasOwners && onAddOwner ? (
        <Button variant="secondary" onClick={onAddOwner}>
          {ADD_OWNER_PLAIN}
        </Button>
      ) : null}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          {CANCEL_LABEL}
        </Button>
        <Button type="submit" disabled={!hasOwners || isSaving}>
          {SAVE_PROJECT}
        </Button>
      </div>
    </form>
  );
}

function projectPayload(
  name: string,
  lockedOwnerId: number | null,
  selectedOwnerId: string,
): ProjectCreate {
  if (lockedOwnerId !== null) {
    return { name };
  }
  return { name, owner_id: Number(selectedOwnerId) };
}
