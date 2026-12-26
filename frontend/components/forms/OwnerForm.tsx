"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import {
  FIELD_EMAIL,
  FIELD_NAME,
  FIELD_PASSWORD,
  PASSWORD_HELPER,
  PLACEHOLDER_OWNER_EMAIL,
  PLACEHOLDER_OWNER_NAME,
  PLACEHOLDER_PASSWORD,
  SAVE_OWNER,
} from "@/components/forms/form-messages";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";

export type OwnerWrite = {
  name: string;
  email: string;
  password: string;
};

export function OwnerForm({
  submitError,
  onCancel,
  onSubmit,
}: {
  submitError: string;
  onCancel: () => void;
  onSubmit: (payload: OwnerWrite) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const emailHasError = submitError.toLowerCase().includes("email");
  const passwordHasError = submitError.toLowerCase().includes("password");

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
      <Field
        label={FIELD_PASSWORD}
        hint={PASSWORD_HELPER}
        error={passwordHasError ? submitError : undefined}
      >
        <TextInput
          type="password"
          value={password}
          placeholder={PLACEHOLDER_PASSWORD}
          hasError={passwordHasError}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          {CANCEL_LABEL}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {SAVE_OWNER}
        </Button>
      </div>
    </form>
  );
}
