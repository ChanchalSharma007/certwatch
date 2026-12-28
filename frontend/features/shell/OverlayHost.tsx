"use client";

import { useState } from "react";
import { AddAssetDrawer } from "@/features/assets/components/AddAssetDrawer";
import { AddProjectDrawer } from "@/features/projects/components/AddProjectDrawer";
import { AddOwnerDrawer, EditOwnerDrawer } from "@/features/owners/components/OwnerDrawers";
import { signedInAccount, useAuth } from "@/shared/providers/AuthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { useToast } from "@/shared/providers/ToastProvider";
import { isAdmin } from "@/shared/domain/account-role";
import { ASSET_SAVED } from "@/features/assets/asset-form-messages";
import { OWNER_SAVED } from "@/features/owners/owner-form-messages";
import { PROJECT_SAVED } from "@/features/projects/project-form-messages";
import { useFormLists } from "@/features/assets/hooks/useFormLists";
import { OWNER_UPDATED } from "@/features/owners/owners-messages";

export function OverlayHost({ onChanged }: { onChanged: () => void }) {
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { overlay, editingOwner, openAddOwner, openAddProject, closeOverlay } =
    useOverlay();
  const { showToast } = useToast();
  const { owners, projects, listsReady, loadError } = useFormLists(overlay);
  const [submitError, setSubmitError] = useState("");
  const [errorOverlay, setErrorOverlay] = useState(overlay);
  const canManageOwners = isAdmin(signedIn);
  const formError = submitError || loadError;

  // Clear during render so a new overlay never flashes the previous overlay's error.
  if (overlay !== errorOverlay) {
    setErrorOverlay(overlay);
    setSubmitError("");
  }

  function finishSaving(toastMessage: string) {
    showToast(toastMessage);
    closeOverlay();
    onChanged();
  }

  if (overlay === "addAsset") {
    return (
      <AddAssetDrawer
        listsReady={listsReady}
        owners={owners}
        projects={projects}
        lockedOwnerId={signedIn.owner_id}
        canManageOwners={canManageOwners}
        submitError={formError}
        onClose={closeOverlay}
        onAddOwner={openAddOwner}
        onAddProject={openAddProject}
        onSubmitError={setSubmitError}
        onSaved={() => finishSaving(ASSET_SAVED)}
      />
    );
  }

  if (overlay === "addProject") {
    return (
      <AddProjectDrawer
        listsReady={listsReady}
        owners={owners}
        lockedOwnerId={signedIn.owner_id}
        canManageOwners={canManageOwners}
        submitError={formError}
        onClose={closeOverlay}
        onAddOwner={openAddOwner}
        onSubmitError={setSubmitError}
        onSaved={() => finishSaving(PROJECT_SAVED)}
      />
    );
  }

  if (overlay === "addOwner" && canManageOwners) {
    return (
      <AddOwnerDrawer
        submitError={formError}
        onClose={closeOverlay}
        onSubmitError={setSubmitError}
        onSaved={() => finishSaving(OWNER_SAVED)}
      />
    );
  }

  if (overlay === "editOwner" && canManageOwners && editingOwner !== null) {
    return (
      <EditOwnerDrawer
        owner={editingOwner}
        submitError={formError}
        onClose={closeOverlay}
        onSubmitError={setSubmitError}
        onSaved={() => finishSaving(OWNER_UPDATED)}
      />
    );
  }

  return null;
}
