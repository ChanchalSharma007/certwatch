"use client";

import { useState } from "react";
import { useToast } from "@/shared/providers/ToastProvider";
import { DateBox } from "@/shared/ui/DateBox";
import { Dialog } from "@/shared/ui/Dialog";
import { Field, TextArea, TextInput } from "@/shared/ui/Field";
import { FormActions } from "@/shared/ui/FormActions";
import { detailFromUnknown } from "@/shared/api/api-error";
import { createRenewal } from "@/shared/api/certwatch-api";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";
import {
  FIELD_CURRENT_EXPIRY,
  FIELD_NEW_EXPIRY,
  FIELD_NOTE,
  PLACEHOLDER_RENEWAL_NOTE,
  RECORD_RENEWAL,
  RECORD_RENEWAL_TITLE,
  RENEWAL_RECORDED,
} from "@/components/screens/asset-detail-messages";
import type { AssetView } from "@/shared/types/certwatch";

export function RenewDialog({
  asset,
  onClose,
  onSaved,
}: {
  asset: AssetView;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [newExpiry, setNewExpiry] = useState("");
  const [note, setNote] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function recordRenewal() {
    setIsSaving(true);
    try {
      await createRenewal(asset.id, { new_expiry_date: newExpiry, note });
      showToast(RENEWAL_RECORDED);
      await onSaved();
    } catch (error: unknown) {
      setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog title={RECORD_RENEWAL_TITLE} subtitle={asset.name} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void recordRenewal();
        }}
      >
        <Field label={FIELD_CURRENT_EXPIRY}>
          <TextInput value={asset.expiry_date} readOnly />
        </Field>
        <Field label={FIELD_NEW_EXPIRY} error={submitError || undefined}>
          <DateBox
            value={newExpiry}
            hasError={submitError !== ""}
            onChange={setNewExpiry}
          />
        </Field>
        <Field label={FIELD_NOTE}>
          <TextArea
            value={note}
            placeholder={PLACEHOLDER_RENEWAL_NOTE}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        <FormActions
          isSaving={isSaving}
          saveLabel={RECORD_RENEWAL}
          onCancel={onClose}
          className=""
        />
      </form>
    </Dialog>
  );
}
