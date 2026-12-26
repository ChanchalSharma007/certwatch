"use client";

import { useState } from "react";
import { useToast } from "@/components/shell/ToastProvider";
import { Button } from "@/components/ui/Button";
import { DateBox } from "@/components/ui/DateBox";
import { Dialog } from "@/components/ui/Dialog";
import { Field, TextArea, TextInput } from "@/components/ui/Field";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";
import { detailFromUnknown } from "@/lib/api-error";
import { createRenewal } from "@/lib/certwatch-api";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import {
  FIELD_CURRENT_EXPIRY,
  FIELD_NEW_EXPIRY,
  FIELD_NOTE,
  PLACEHOLDER_RENEWAL_NOTE,
  RECORD_RENEWAL,
  RECORD_RENEWAL_TITLE,
  RENEWAL_RECORDED,
} from "@/components/screens/asset-detail-messages";
import type { AssetView } from "@/types/certwatch";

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

  async function recordRenewal() {
    try {
      await createRenewal(asset.id, { new_expiry_date: newExpiry, note });
      showToast(RENEWAL_RECORDED);
      await onSaved();
    } catch (error: unknown) {
      setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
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
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {CANCEL_LABEL}
          </Button>
          <Button type="submit">{RECORD_RENEWAL}</Button>
        </div>
      </form>
    </Dialog>
  );
}
