"use client";

import { useState, type FormEvent } from "react";
import { PasswordField } from "@/features/owners/components/PasswordField";
import { FormActions } from "@/shared/ui/FormActions";
import { Field, TextInput } from "@/shared/ui/Field";
import { useSaving } from "@/shared/forms/useSaving";
import {
  EMAIL_ERROR_FIELD,
  NAME_ERROR_FIELD,
  OWNER_ERROR_FIELDS,
  PASSWORD_ERROR_FIELD,
  errorFieldFor,
} from "@/shared/forms/error-field";
import {
  EDIT_PASSWORD_HELPER,
  PASSWORD_HELPER,
  PLACEHOLDER_OWNER_NAME,
  SAVE_OWNER,
  SAVE_OWNER_CHANGES,
} from "@/features/owners/owner-form-messages";
import {
  FIELD_EMAIL,
  FIELD_NAME,
  PLACEHOLDER_OWNER_EMAIL,
} from "@/shared/forms/form-messages";
import type { Owner, OwnerWrite } from "@/shared/types/certwatch";

export function OwnerForm({
  owner,
  submitError,
  onCancel,
  onSubmit,
}: {
  owner?: Owner;
  submitError: string;
  onCancel: () => void;
  onSubmit: (payload: OwnerWrite) => Promise<void>;
}) {
  const [name, setName] = useState(owner?.name ?? "");
  const [email, setEmail] = useState(owner?.email ?? "");
  const [password, setPassword] = useState(owner?.password ?? "");
  const { isSaving, runSaving } = useSaving();
  const isEditing = owner !== undefined;
  const errorFields = errorFieldFor(submitError, OWNER_ERROR_FIELDS);
  const nameHasError = errorFields.includes(NAME_ERROR_FIELD);
  const emailHasError = errorFields.includes(EMAIL_ERROR_FIELD);
  const passwordHasError = errorFields.includes(PASSWORD_ERROR_FIELD);
  const passwordHint = isEditing ? EDIT_PASSWORD_HELPER : PASSWORD_HELPER;
  const saveLabel = isEditing ? SAVE_OWNER_CHANGES : SAVE_OWNER;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runSaving(() => onSubmit({ name, email, password }));
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field
        label={FIELD_NAME}
        error={nameHasError && submitError ? submitError : undefined}
      >
        <TextInput
          value={name}
          placeholder={PLACEHOLDER_OWNER_NAME}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Field label={FIELD_EMAIL} error={emailHasError ? submitError : undefined}>
        <TextInput
          type="email"
          value={email}
          placeholder={PLACEHOLDER_OWNER_EMAIL}
          hasError={emailHasError}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <PasswordField
        value={password}
        hint={passwordHint}
        error={passwordHasError ? submitError : undefined}
        onChange={setPassword}
      />
      <FormActions
        isSaving={isSaving}
        saveLabel={saveLabel}
        onCancel={onCancel}
      />
    </form>
  );
}
