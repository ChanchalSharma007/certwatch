"use client";

import { OwnerForm } from "@/features/owners/components/OwnerForm";
import { Drawer } from "@/shared/ui/Drawer";
import { createOwner, updateOwner } from "@/shared/api/certwatch-api";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import {
  ADD_OWNER_SUBTITLE,
  ADD_OWNER_TITLE,
  EDIT_OWNER_SUBTITLE,
  EDIT_OWNER_TITLE,
} from "@/shared/forms/form-messages";
import type { Owner } from "@/shared/types/certwatch";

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
    <OwnerDrawer
      title={ADD_OWNER_TITLE}
      subtitle={ADD_OWNER_SUBTITLE}
      submitError={submitError}
      onClose={onClose}
      onSubmit={(payload) =>
        submitOrReport(
          () => createOwner(payload).then(() => undefined),
          onSaved,
          onSubmitError,
        )
      }
    />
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
    <OwnerDrawer
      title={EDIT_OWNER_TITLE}
      subtitle={EDIT_OWNER_SUBTITLE}
      owner={owner}
      submitError={submitError}
      onClose={onClose}
      onSubmit={(payload) =>
        submitOrReport(
          () => updateOwner(owner.id, payload).then(() => undefined),
          onSaved,
          onSubmitError,
        )
      }
    />
  );
}

function OwnerDrawer({
  title,
  subtitle,
  owner,
  submitError,
  onClose,
  onSubmit,
}: {
  title: string;
  subtitle: string;
  owner?: Owner;
  submitError: string;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
}) {
  return (
    <Drawer title={title} subtitle={subtitle} onClose={onClose}>
      <OwnerForm
        owner={owner}
        submitError={submitError}
        onCancel={onClose}
        onSubmit={onSubmit}
      />
    </Drawer>
  );
}
