"use client";

import { AssetForm } from "@/features/assets/components/AssetForm";
import { Drawer } from "@/shared/ui/Drawer";
import { createAsset } from "@/shared/api/certwatch-api";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import {
  ADD_ASSET_TITLE,
  ASSET_FORM_SUBTITLE,
} from "@/features/assets/asset-form-messages";
import { LOADING_LABEL } from "@/shared/ui/ui-messages";
import type { Owner, ProjectView } from "@/shared/types/certwatch";

export function AddAssetDrawer({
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
            submitOrReport(() => createAsset(payload), onSaved, onSubmitError)
          }
        />
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}
