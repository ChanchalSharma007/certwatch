"use client";

import { useState, type FormEvent } from "react";
import { FormActions } from "@/shared/ui/FormActions";
import { Field, TextInput } from "@/shared/ui/Field";
import { OwnerSelectField } from "@/shared/forms/OwnerSelectField";
import { useSaving } from "@/shared/forms/useSaving";
import { FIELD_PROJECT } from "@/shared/forms/form-messages";
import {
  PLACEHOLDER_PROJECT_NAME,
  SAVE_PROJECT,
} from "@/features/projects/project-form-messages";
import type { Owner, ProjectCreate } from "@/shared/types/certwatch";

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
  const { isSaving, runSaving } = useSaving();
  const hasOwners = lockedOwnerId !== null || owners.length > 0;
  const selectedOwnerId = ownerId || String(owners[0]?.id ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasOwners) {
      return;
    }
    await runSaving(() =>
      onSubmit(projectPayload(name, lockedOwnerId, selectedOwnerId)),
    );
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
      <OwnerSelectField
        owners={owners}
        selectedOwnerId={selectedOwnerId}
        lockedOwnerId={lockedOwnerId}
        hasOwners={hasOwners}
        onOwnerChange={setOwnerId}
        onAddOwner={onAddOwner}
      />
      <FormActions
        isSaving={isSaving}
        saveLabel={SAVE_PROJECT}
        onCancel={onCancel}
        saveDisabled={!hasOwners}
      />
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
