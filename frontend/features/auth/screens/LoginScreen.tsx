"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/shared/providers/AuthProvider";
import { useHealth } from "@/shared/providers/HealthProvider";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import { Field, TextInput } from "@/shared/ui/Field";
import { GlassCard } from "@/shared/ui/GlassCard";
import { PAGE_TITLE_CLASS } from "@/shared/ui/ui-messages";
import { detailFromUnknown } from "@/shared/api/api-error";
import { useSaving } from "@/shared/forms/useSaving";
import {
  FIELD_EMAIL,
  FIELD_PASSWORD,
  PLACEHOLDER_OWNER_EMAIL,
  PLACEHOLDER_PASSWORD,
} from "@/shared/forms/form-messages";
import {
  API_OFFLINE,
  API_OFFLINE_BODY,
  CHECK_CONNECTION,
} from "@/shared/loading/load-messages";
import {
  LOGIN_ACTION,
  LOGIN_BUSY,
  LOGIN_FAILED,
  LOGIN_SUBTITLE,
  LOGIN_TITLE,
} from "@/features/auth/login-messages";
import { APP_NAME } from "@/shared/config/shell-messages";

export function LoginScreen() {
  const { signIn } = useAuth();
  const { isOnline, isChecking } = useHealth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState("");
  const { isSaving, runSaving } = useSaving();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    await runSaving(signInOrReport);
  }

  async function signInOrReport() {
    try {
      await signIn(email, password);
    } catch (caught: unknown) {
      setSubmitError(detailFromUnknown(caught, CHECK_CONNECTION));
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <GlassCard className="w-full max-w-md p-8">
        <p className="text-lg font-semibold tracking-tight text-ink">{APP_NAME}</p>
        <h1 className={`mt-6 tracking-tight text-ink ${PAGE_TITLE_CLASS}`}>
          {LOGIN_TITLE}
        </h1>
        <p className="mt-1 text-sm text-muted">{LOGIN_SUBTITLE}</p>
        {!isChecking && !isOnline ? (
          <div className="mt-4">
            <Banner tone="danger" title={API_OFFLINE} body={API_OFFLINE_BODY} />
          </div>
        ) : null}
        <form className="mt-6 space-y-4" onSubmit={(event) => void handleSubmit(event)}>
          <Field label={FIELD_EMAIL}>
            <TextInput
              type="email"
              autoComplete="username"
              value={email}
              placeholder={PLACEHOLDER_OWNER_EMAIL}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label={FIELD_PASSWORD} error={submitError || undefined}>
            <TextInput
              type="password"
              autoComplete="current-password"
              value={password}
              placeholder={PLACEHOLDER_PASSWORD}
              hasError={submitError !== ""}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          {submitError ? (
            <p className="sr-only">{LOGIN_FAILED}</p>
          ) : null}
          <Button type="submit" className="w-full" disabled={isSaving || (!isOnline && !isChecking)}>
            {isSaving ? LOGIN_BUSY : LOGIN_ACTION}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
