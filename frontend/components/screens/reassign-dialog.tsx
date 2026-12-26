"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/shell/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field, SelectInput, TextInput } from "@/components/ui/Field";
import { CANCEL_LABEL, LOADING_LABEL } from "@/components/ui/ui-messages";
import { detailFromUnknown } from "@/lib/api-error";
import { fetchOwners, reassignOwner } from "@/lib/certwatch-api";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import {
  FIELD_CURRENT_OWNER,
  FIELD_NEW_OWNER,
  HISTORY_STAYS,
  OWNER_REASSIGNED,
  REASSIGN_OWNER,
  REASSIGN_TITLE,
} from "@/components/screens/asset-detail-messages";
import type { AssetView, Owner } from "@/types/certwatch";

export function ReassignDialog({
  asset,
  onClose,
  onSaved,
}: {
  asset: AssetView;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [ownerId, setOwnerId] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [listsReady, setListsReady] = useState(false);
  const currentOwner = owners.find((owner) => owner.id === asset.owner_id);

  useEffect(() => {
    let isActive = true;
    fetchOwners()
      .then((nextOwners) => {
        if (isActive) {
          setOwners(nextOwners);
          setOwnerId(String(nextOwners[0]?.id ?? ""));
          setListsReady(true);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
          setListsReady(true);
        }
      });
    return () => {
      isActive = false;
    };
  }, []);

  async function saveOwner() {
    try {
      await reassignOwner(asset.id, Number(ownerId));
      showToast(OWNER_REASSIGNED);
      await onSaved();
    } catch (error: unknown) {
      setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
    }
  }

  return (
    <Dialog title={REASSIGN_TITLE} subtitle={asset.name} onClose={onClose}>
      {listsReady && owners.length > 0 ? (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void saveOwner();
          }}
        >
          <Field label={FIELD_CURRENT_OWNER}>
            <TextInput
              value={
                currentOwner
                  ? `${currentOwner.name} · ${currentOwner.email}`
                  : asset.owner_name
              }
              readOnly
            />
          </Field>
          <Field label={FIELD_NEW_OWNER} error={submitError || undefined} hint={HISTORY_STAYS}>
            <SelectInput
              value={ownerId}
              onChange={(event) => setOwnerId(event.target.value)}
            >
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} · {owner.email}
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              {CANCEL_LABEL}
            </Button>
            <Button type="submit">{REASSIGN_OWNER}</Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted">{submitError || LOADING_LABEL}</p>
      )}
    </Dialog>
  );
}
