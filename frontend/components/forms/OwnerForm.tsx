"use client";

import { useState, type FormEvent } from "react";
import { PasswordField } from "@/components/forms/PasswordField";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import {
  EDIT_PASSWORD_HELPER,
  FIELD_EMAIL,
  FIELD_NAME,
  PASSWORD_HELPER,
  PLACEHOLDER_OWNER_EMAIL,
  PLACEHOLDER_OWNER_NAME,
  SAVE_OWNER,
  SAVE_OWNER_CHANGES,
} from "@/components/forms/form-messages";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";
import type { Owner } from "@/types/certwatch";

export type OwnerWrite = {
  name: string;
  email: string;
  password: string;
};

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
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = owner !== undefined;
  const emailHasError = submitError.toLowerCase().includes("email");
  const passwordHasError = submitError.toLowerCase().includes("password");
  const passwordHint = isEditing ? EDIT_PASSWORD_HELPER : PASSWORD_HELPER;
  const saveLabel = isEditing ? SAVE_OWNER_CHANGES : SAVE_OWNER;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSubmit({ name, email, password });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field
        label={FIELD_NAME}
        error={!emailHasError && !passwordHasError && submitError ? submitError : undefined}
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
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          {CANCEL_LABEL}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {saveLabel}
        </Button>
      </div>
    </form>
  );
}
