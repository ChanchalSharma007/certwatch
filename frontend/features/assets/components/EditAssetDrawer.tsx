"use client";

import { useState } from "react";
import { AssetForm } from "@/features/assets/components/AssetForm";
import { signedInAccount, useAuth } from "@/shared/providers/AuthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { useToast } from "@/shared/providers/ToastProvider";
import { isAdmin } from "@/shared/domain/account-role";
import { Drawer } from "@/shared/ui/Drawer";
import { updateAsset } from "@/shared/api/certwatch-api";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import {
  ASSET_FORM_SUBTITLE,
  ASSET_SAVED,
  EDIT_ASSET_TITLE,
} from "@/features/assets/asset-form-messages";
import { useFormLists } from "@/features/assets/hooks/useFormLists";
import { LOADING_LABEL } from "@/shared/ui/ui-messages";
import type { AssetView } from "@/shared/types/certwatch";

const EDIT_ASSET_LISTS = "edit-asset";

export function EditAssetDrawer({
  asset,
  onClose,
  onSaved,
}: {
  asset: AssetView;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { openAddOwner, openAddProject } = useOverlay();
  const { showToast } = useToast();
  const { owners, projects, listsReady, loadError } = useFormLists(EDIT_ASSET_LISTS);
  const [submitError, setSubmitError] = useState("");
  const formError = submitError || loadError;

  return (
    <Drawer title={EDIT_ASSET_TITLE} subtitle={ASSET_FORM_SUBTITLE} onClose={onClose}>
      {listsReady && owners.length > 0 && projects.length > 0 ? (
        <AssetForm
          owners={owners}
          projects={projects}
          lockedOwnerId={signedIn.owner_id}
          initialAsset={asset}
          submitError={formError}
          onCancel={onClose}
          onAddOwner={isAdmin(signedIn) ? openAddOwner : null}
          onAddProject={openAddProject}
          onSubmit={(payload) =>
            submitOrReport(
              async () => {
                await updateAsset(asset.id, payload);
                showToast(ASSET_SAVED);
              },
              onSaved,
              setSubmitError,
            )
          }
        />
      ) : (
        <p className="text-sm text-muted">{formError || LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}
