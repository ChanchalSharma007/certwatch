"use client";

import { Field, TextInput } from "@/shared/ui/Field";
import { RenewIcon } from "@/shared/ui/icons/Icons";
import { generatePassword } from "@/features/owners/lib/generate-password";
import { AUTO_GENERATE_PASSWORD } from "@/features/owners/owner-form-messages";
import {
  FIELD_PASSWORD,
  PLACEHOLDER_PASSWORD,
} from "@/shared/forms/form-messages";

export function PasswordField({
  value,
  hint,
  error,
  onChange,
}: {
  value: string;
  hint: string;
  error?: string;
  onChange: (password: string) => void;
}) {
  function fillGeneratedPassword() {
    onChange(generatePassword());
  }

  return (
    <Field label={FIELD_PASSWORD} hint={hint} error={error}>
      <div className="relative">
        <TextInput
          type="text"
          value={value}
          placeholder={PLACEHOLDER_PASSWORD}
          hasError={error !== undefined && error !== ""}
          className="pr-12"
          autoComplete="new-password"
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={AUTO_GENERATE_PASSWORD}
          className="group absolute right-2 top-1/2 mt-0.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-white hover:text-ink"
          onClick={fillGeneratedPassword}
        >
          <RenewIcon className="h-4 w-4" />
          <span className="pointer-events-none absolute -top-8 right-0 hidden whitespace-nowrap rounded-full bg-ink px-2 py-1 text-[11px] font-medium text-white group-hover:block">
            {AUTO_GENERATE_PASSWORD}
          </span>
        </button>
      </div>
    </Field>
  );
}
