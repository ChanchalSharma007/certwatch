"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  AssetExpiryField,
  AssetNameField,
  AssetOwnerField,
  AssetProjectField,
  AssetServiceNotesFields,
  AssetTypeEnvironmentFields,
} from "@/components/forms/asset-form-fields";
import {
  DEFAULT_ASSET_TYPE,
  DEFAULT_ENVIRONMENT,
  SAVE_ASSET,
} from "@/components/forms/form-messages";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";
import type {
  AssetType,
  AssetView,
  AssetWrite,
  Environment,
  Owner,
  ProjectView,
} from "@/types/certwatch";

export function AssetForm({
  owners,
  projects,
  lockedOwnerId,
  initialAsset,
  submitError,
  onCancel,
  onAddOwner,
  onAddProject,
  onSubmit,
}: {
  owners: Owner[];
  projects: ProjectView[];
  lockedOwnerId: number | null;
  initialAsset?: AssetView;
  submitError: string;
  onCancel: () => void;
  onAddOwner: (() => void) | null;
  onAddProject: () => void;
  onSubmit: (payload: AssetWrite) => Promise<void>;
}) {
  const visibleProjects = projectsForOwner(projects, lockedOwnerId);
  const [name, setName] = useState(initialAsset?.name ?? "");
  const [assetType, setAssetType] = useState<AssetType>(
    initialAsset?.asset_type ?? DEFAULT_ASSET_TYPE,
  );
  const [environment, setEnvironment] = useState<Environment>(
    initialAsset?.environment ?? DEFAULT_ENVIRONMENT,
  );
  const [expiryDate, setExpiryDate] = useState(initialAsset?.expiry_date ?? "");
  const [projectId, setProjectId] = useState(
    String(initialAsset?.project_id ?? visibleProjects[0]?.id ?? ""),
  );
  const [ownerId, setOwnerId] = useState(
    String(initialAsset?.owner_id ?? lockedOwnerId ?? owners[0]?.id ?? ""),
  );
  const [serviceName, setServiceName] = useState(initialAsset?.service_name ?? "");
  const [notes, setNotes] = useState(initialAsset?.notes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const hasOwners = lockedOwnerId !== null || owners.length > 0;
  const hasProjects = visibleProjects.length > 0;
  const selectedProjectId = projectId || String(visibleProjects[0]?.id ?? "");
  const selectedOwnerId = ownerForProject({
    projects: visibleProjects,
    projectId: selectedProjectId,
    selectedOwnerId: ownerId,
    lockedOwnerId,
  });
  const expiryHasError = submitError.toLowerCase().includes("expiry");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasOwners || !hasProjects) {
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit({
        name,
        asset_type: assetType,
        environment,
        expiry_date: expiryDate,
        owner_id: Number(selectedOwnerId),
        project_id: Number(selectedProjectId),
        service_name: serviceName,
        notes,
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AssetNameField name={name} onNameChange={setName} />
      <AssetTypeEnvironmentFields
        assetType={assetType}
        environment={environment}
        onAssetTypeChange={setAssetType}
        onEnvironmentChange={setEnvironment}
      />
      <AssetExpiryField
        expiryDate={expiryDate}
        submitError={submitError}
        expiryHasError={expiryHasError}
        onExpiryChange={setExpiryDate}
      />
      <AssetProjectField
        visibleProjects={visibleProjects}
        selectedProjectId={selectedProjectId}
        lockedOwnerId={lockedOwnerId}
        hasProjects={hasProjects}
        onProjectChange={setProjectId}
        onAddProject={onAddProject}
      />
      <AssetOwnerField
        owners={owners}
        selectedOwnerId={selectedOwnerId}
        lockedOwnerId={lockedOwnerId}
        hasOwners={hasOwners}
        onOwnerChange={setOwnerId}
        onAddOwner={onAddOwner}
      />
      <AssetServiceNotesFields
        serviceName={serviceName}
        notes={notes}
        onServiceChange={setServiceName}
        onNotesChange={setNotes}
      />
      {submitError && !expiryHasError ? (
        <p className="text-sm text-danger">{submitError}</p>
      ) : null}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          {CANCEL_LABEL}
        </Button>
        <Button type="submit" disabled={!hasOwners || !hasProjects || isSaving}>
          {SAVE_ASSET}
        </Button>
      </div>
    </form>
  );
}

function projectsForOwner(
  projects: ProjectView[],
  lockedOwnerId: number | null,
): ProjectView[] {
  if (lockedOwnerId === null) {
    return projects;
  }
  return projects.filter((project) => project.owner_id === lockedOwnerId);
}

function ownerForProject({
  projects,
  projectId,
  selectedOwnerId,
  lockedOwnerId,
}: {
  projects: ProjectView[];
  projectId: string;
  selectedOwnerId: string;
  lockedOwnerId: number | null;
}): string {
  if (lockedOwnerId !== null) {
    return String(lockedOwnerId);
  }
  const project = projects.find((item) => String(item.id) === projectId);
  if (project !== undefined) {
    return String(project.owner_id);
  }
  return selectedOwnerId;
}
