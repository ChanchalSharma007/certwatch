"use client";

import { useState } from "react";
import {
  ASSET_DELETED,
  CONFIRM_DELETE,
  DELETE_ASSET_TITLE,
  DELETE_WARNING_TITLE,
  DELETING_ASSET,
} from "@/features/assets/delete-asset-messages";
import { deleteAssetWarning } from "@/features/assets/lib/delete-asset-warning";
import { deleteAsset } from "@/shared/api/certwatch-api";
import { FormError } from "@/shared/forms/FormError";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import { useSaving } from "@/shared/forms/useSaving";
import { useToast } from "@/shared/providers/ToastProvider";
import type { AssetView } from "@/shared/types/certwatch";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import { Dialog } from "@/shared/ui/Dialog";
import { CANCEL_LABEL } from "@/shared/ui/ui-messages";

export function DeleteAssetDialog({
  asset,
  renewalCount,
  onClose,
  onDeleted,
}: {
  asset: AssetView;
  renewalCount: number;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { showToast } = useToast();
  const [deleteError, setDeleteError] = useState("");
  const { isSaving: isDeleting, runSaving } = useSaving();

  async function confirmDelete() {
    setDeleteError("");
    await runSaving(() =>
      submitOrReport(deleteAndAnnounce, onDeleted, setDeleteError),
    );
  }

  async function deleteAndAnnounce() {
    await deleteAsset(asset.id);
    showToast(ASSET_DELETED);
  }

  function closeUnlessDeleting() {
    if (!isDeleting) {
      onClose();
    }
  }

  return (
    <Dialog
      title={DELETE_ASSET_TITLE}
      subtitle={asset.name}
      onClose={closeUnlessDeleting}
    >
      <div className="space-y-4">
        <Banner
          tone="danger"
          title={DELETE_WARNING_TITLE}
          body={deleteAssetWarning(asset.name, renewalCount)}
        />
        {deleteError ? <FormError message={deleteError} /> : null}
        <DeleteActions
          isDeleting={isDeleting}
          onCancel={onClose}
          onConfirm={() => void confirmDelete()}
        />
      </div>
    </Dialog>
  );
}

function DeleteActions({
  isDeleting,
  onCancel,
  onConfirm,
}: {
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="flex justify-end gap-2">
      <Button variant="ghost" onClick={onCancel} disabled={isDeleting}>
        {CANCEL_LABEL}
      </Button>
      <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
        {isDeleting ? DELETING_ASSET : CONFIRM_DELETE}
      </Button>
    </div>
  );
}
