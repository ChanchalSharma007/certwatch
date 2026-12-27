"use client";

import { OwnerForm } from "@/components/forms/OwnerForm";
import { Drawer } from "@/components/ui/Drawer";
import { detailFromUnknown } from "@/lib/api-error";
import { createOwner, updateOwner } from "@/lib/certwatch-api";
import {
  ADD_OWNER_SUBTITLE,
  ADD_OWNER_TITLE,
  EDIT_OWNER_SUBTITLE,
  EDIT_OWNER_TITLE,
} from "@/components/forms/form-messages";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import type { Owner } from "@/types/certwatch";

export function AddOwnerDrawer({
  submitError,
  onClose,
  onSubmitError,
  onSaved,
}: {
  submitError: string;
  onClose: () => void;
  onSubmitError: (message: string) => void;
  onSaved: () => void;
}) {
  return (
    <Drawer
      title={ADD_OWNER_TITLE}
      subtitle={ADD_OWNER_SUBTITLE}
      onClose={onClose}
    >
      <OwnerForm
        submitError={submitError}
        onCancel={onClose}
        onSubmit={async (payload) => {
          try {
            await createOwner(payload);
            onSaved();
          } catch (error: unknown) {
            onSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
          }
        }}
      />
    </Drawer>
  );
}

export function EditOwnerDrawer({
  owner,
  submitError,
  onClose,
  onSubmitError,
  onSaved,
}: {
  owner: Owner;
  submitError: string;
  onClose: () => void;
  onSubmitError: (message: string) => void;
  onSaved: () => void;
}) {
  return (
    <Drawer
      title={EDIT_OWNER_TITLE}
      subtitle={EDIT_OWNER_SUBTITLE}
      onClose={onClose}
    >
      <OwnerForm
        owner={owner}
        submitError={submitError}
        onCancel={onClose}
        onSubmit={async (payload) => {
          try {
            await updateOwner(owner.id, payload);
            onSaved();
          } catch (error: unknown) {
            onSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
          }
        }}
      />
    </Drawer>
  );
}
