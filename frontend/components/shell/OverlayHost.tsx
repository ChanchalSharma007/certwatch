"use client";

import { useEffect, useState } from "react";
import { AssetForm } from "@/components/forms/AssetForm";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { AddOwnerDrawer, EditOwnerDrawer } from "@/components/shell/owner-drawers";
import { Drawer } from "@/components/ui/Drawer";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { isAdmin } from "@/lib/account-role";
import { detailFromUnknown } from "@/lib/api-error";
import {
  createAsset,
  createProject,
  fetchOwners,
  fetchProjects,
} from "@/lib/certwatch-api";
import {
  ADD_ASSET_TITLE,
  ADD_PROJECT_SUBTITLE,
  ADD_PROJECT_TITLE,
  ASSET_FORM_SUBTITLE,
  ASSET_SAVED,
  OWNER_SAVED,
  PROJECT_SAVED,
} from "@/components/forms/form-messages";
import { OWNER_UPDATED } from "@/components/screens/owners-messages";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import { LOADING_LABEL } from "@/components/ui/ui-messages";
import type { Owner, ProjectView } from "@/types/certwatch";

export function OverlayHost({ onChanged }: { onChanged: () => void }) {
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { overlay, editingOwner, openAddOwner, openAddProject, closeOverlay } =
    useOverlay();
  const { showToast } = useToast();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [loadedOverlay, setLoadedOverlay] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [errorOverlay, setErrorOverlay] = useState(overlay);
  const listsReady = overlay !== null && loadedOverlay === overlay;
  const canManageOwners = isAdmin(signedIn);

  if (overlay !== errorOverlay) {
    setErrorOverlay(overlay);
    setSubmitError("");
    if (overlay === null) {
      setLoadedOverlay(null);
    }
  }

  useEffect(() => {
    if (overlay === null) {
      return;
    }
    let isActive = true;
    Promise.all([fetchOwners(), fetchProjects()])
      .then(([nextOwners, nextProjects]) => {
        if (isActive) {
          setOwners(nextOwners);
          setProjects(nextProjects);
          setLoadedOverlay(overlay);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
          setLoadedOverlay(overlay);
        }
      });
    return () => {
      isActive = false;
    };
  }, [overlay]);

  if (overlay === "addAsset") {
    return (
      <AddAssetDrawer
        listsReady={listsReady}
        owners={owners}
        projects={projects}
        lockedOwnerId={signedIn.owner_id}
        canManageOwners={canManageOwners}
        submitError={submitError}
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
        submitError={submitError}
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
        submitError={submitError}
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
        submitError={submitError}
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
          onSubmit={async (payload) => {
            try {
              await createAsset(payload);
              onSaved();
            } catch (error: unknown) {
              onSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
            }
          }}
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
          onSubmit={async (payload) => {
            try {
              await createProject(payload);
              onSaved();
            } catch (error: unknown) {
              onSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
            }
          }}
        />
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}

