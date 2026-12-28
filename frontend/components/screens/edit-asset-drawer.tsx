"use client";

import { useState } from "react";
import { AssetForm } from "@/components/forms/AssetForm";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { isAdmin } from "@/lib/account-role";
import { Drawer } from "@/components/ui/Drawer";
import { updateAsset } from "@/lib/certwatch-api";
import { submitOrReport } from "@/lib/submit-or-report";
import { ASSET_FORM_SUBTITLE, ASSET_SAVED, EDIT_ASSET_TITLE } from "@/components/forms/form-messages";
import { useFormLists } from "@/components/screens/useFormLists";
import { LOADING_LABEL } from "@/components/ui/ui-messages";
import type { AssetView } from "@/types/certwatch";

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
