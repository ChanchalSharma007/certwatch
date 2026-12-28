"use client";

import { Field, TextInput } from "@/shared/ui/Field";
import { generatePassword } from "@/features/owners/lib/generate-password";
import {
  AUTO_GENERATE_PASSWORD,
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
          <GenerateIcon />
          <span className="pointer-events-none absolute -top-8 right-0 hidden whitespace-nowrap rounded-full bg-ink px-2 py-1 text-[11px] font-medium text-white group-hover:block">
            {AUTO_GENERATE_PASSWORD}
          </span>
        </button>
      </div>
    </Field>
  );
}

function GenerateIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M15.5 10a5.5 5.5 0 1 1-1.4-3.6"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M15.6 4.8v3.1h-3.1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
