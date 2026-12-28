"use client";

import { ProjectForm } from "@/features/projects/components/ProjectForm";
import { Drawer } from "@/shared/ui/Drawer";
import { createProject } from "@/shared/api/certwatch-api";
import { submitOrReport } from "@/shared/forms/submit-or-report";
import {
  ADD_PROJECT_SUBTITLE,
  ADD_PROJECT_TITLE,
} from "@/features/projects/project-form-messages";
import { LOADING_LABEL } from "@/shared/ui/ui-messages";
import type { Owner } from "@/shared/types/certwatch";

export function AddProjectDrawer({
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
            submitOrReport(() => createProject(payload), onSaved, onSubmitError)
          }
        />
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}
