"use client";

import { useState } from "react";
import { AssetForm } from "@/features/assets/components/AssetForm";
import { ProjectForm } from "@/features/projects/components/ProjectForm";
import { AddOwnerDrawer, EditOwnerDrawer } from "@/features/owners/components/owner-drawers";
import { Drawer } from "@/shared/ui/Drawer";
import { signedInAccount, useAuth } from "@/shared/providers/AuthProvider";
import { useOverlay } from "@/shared/providers/OverlayProvider";
import { useToast } from "@/shared/providers/ToastProvider";
import { isAdmin } from "@/shared/domain/account-role";
import { createAsset, createProject } from "@/shared/api/certwatch-api";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import {
  ADD_ASSET_TITLE,
  ADD_PROJECT_SUBTITLE,
  ADD_PROJECT_TITLE,
  ASSET_FORM_SUBTITLE,
  ASSET_SAVED,
  OWNER_SAVED,
  PROJECT_SAVED,
} from "@/shared/forms/form-messages";
import { useFormLists } from "@/features/assets/hooks/useFormLists";
import { OWNER_UPDATED } from "@/features/owners/owners-messages";
import { LOADING_LABEL } from "@/shared/ui/ui-messages";
import type { Owner, ProjectView } from "@/shared/types/certwatch";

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

  if (overlay !== errorOverlay) {
    setErrorOverlay(overlay);
    setSubmitError("");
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
        onSaved={() => {
          showToast(ASSET_SAVED);
          closeOverlay();
          onChanged();
        }}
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
        onSaved={() => {
          showToast(PROJECT_SAVED);
          closeOverlay();
          onChanged();
        }}
      />
    );
  }

  if (overlay === "addOwner" && canManageOwners) {
    return (
      <AddOwnerDrawer
        submitError={formError}
        onClose={closeOverlay}
        onSubmitError={setSubmitError}
        onSaved={() => {
          showToast(OWNER_SAVED);
          closeOverlay();
          onChanged();
        }}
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
        onSaved={() => {
          showToast(OWNER_UPDATED);
          closeOverlay();
          onChanged();
        }}
      />
    );
  }

  return null;
}

function AddAssetDrawer({
  listsReady,
  owners,
  projects,
  lockedOwnerId,
  canManageOwners,
  submitError,
  onClose,
  onAddOwner,
  onAddProject,
  onSubmitError,
  onSaved,
}: {
  listsReady: boolean;
  owners: Owner[];
  projects: ProjectView[];
  lockedOwnerId: number | null;
  canManageOwners: boolean;
  submitError: string;
  onClose: () => void;
  onAddOwner: () => void;
  onAddProject: () => void;
  onSubmitError: (message: string) => void;
  onSaved: () => void;
}) {
  return (
    <Drawer
      title={ADD_ASSET_TITLE}
      subtitle={ASSET_FORM_SUBTITLE}
      onClose={onClose}
    >
      {listsReady ? (
        <AssetForm
          owners={owners}
          projects={projects}
          lockedOwnerId={lockedOwnerId}
          submitError={submitError}
          onCancel={onClose}
          onAddOwner={canManageOwners ? onAddOwner : null}
          onAddProject={onAddProject}
          onSubmit={(payload) =>
            submitOrReport(
              () => createAsset(payload).then(() => undefined),
              onSaved,
              onSubmitError,
            )
          }
        />
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}

function AddProjectDrawer({
  listsReady,
  owners,
  lockedOwnerId,
  canManageOwners,
  submitError,
  onClose,
  onAddOwner,
  onSubmitError,
  onSaved,
}: {
  listsReady: boolean;
  owners: Owner[];
  lockedOwnerId: number | null;
  canManageOwners: boolean;
  submitError: string;
  onClose: () => void;
  onAddOwner: () => void;
  onSubmitError: (message: string) => void;
  onSaved: () => void;
}) {
  return (
    <Drawer
      title={ADD_PROJECT_TITLE}
      subtitle={ADD_PROJECT_SUBTITLE}
      onClose={onClose}
    >
      {listsReady ? (
        <ProjectForm
          owners={owners}
          lockedOwnerId={lockedOwnerId}
          submitError={submitError}
          onCancel={onClose}
          onAddOwner={canManageOwners ? onAddOwner : null}
          onSubmit={(payload) =>
            submitOrReport(
              () => createProject(payload).then(() => undefined),
              onSaved,
              onSubmitError,
            )
          }
        />
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}
