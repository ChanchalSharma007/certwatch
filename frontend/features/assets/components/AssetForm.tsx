"use client";

import type { FormEvent } from "react";
import { FormActions } from "@/shared/ui/FormActions";
import {
  AssetExpiryField,
  AssetNameField,
  AssetProjectField,
  AssetServiceNotesFields,
  AssetTypeEnvironmentFields,
} from "@/features/assets/components/AssetFormFields";
import { useAssetFormValues } from "@/features/assets/hooks/useAssetFormValues";
import { assetWriteFrom } from "@/features/assets/lib/asset-form-values";
import { FormError } from "@/shared/forms/FormError";
import { OwnerSelectField } from "@/shared/forms/OwnerSelectField";
import { useSaving } from "@/shared/forms/useSaving";
import {
  ASSET_ERROR_FIELDS,
  EXPIRY_ERROR_FIELD,
  errorFieldFor,
} from "@/shared/forms/error-field";
import { SAVE_ASSET } from "@/features/assets/asset-form-messages";
import type {
  AssetView,
  AssetWrite,
  Owner,
  ProjectView,
} from "@/shared/types/certwatch";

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
  const { values, selection, setters } = useAssetFormValues({
    initialAsset,
    owners,
    projects,
    lockedOwnerId,
  });
  const { isSaving, runSaving } = useSaving();
  const canSave = selection.hasOwners && selection.hasProjects;
  const expiryHasError = errorFieldFor(submitError, ASSET_ERROR_FIELDS).includes(
    EXPIRY_ERROR_FIELD,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    await runSaving(() => onSubmit(assetWriteFrom(values, selection)));
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AssetNameField name={values.name} onNameChange={setters.setName} />
      <AssetTypeEnvironmentFields
        assetType={values.assetType}
        environment={values.environment}
        onAssetTypeChange={setters.setAssetType}
        onEnvironmentChange={setters.setEnvironment}
      />
      <AssetExpiryField
        expiryDate={values.expiryDate}
        submitError={submitError}
        expiryHasError={expiryHasError}
        onExpiryChange={setters.setExpiryDate}
      />
      <AssetProjectField
        visibleProjects={selection.visibleProjects}
        selectedProjectId={selection.selectedProjectId}
        lockedOwnerId={lockedOwnerId}
        hasProjects={selection.hasProjects}
        onProjectChange={setters.setProjectId}
        onAddProject={onAddProject}
      />
      <OwnerSelectField
        owners={owners}
        selectedOwnerId={selection.selectedOwnerId}
        lockedOwnerId={lockedOwnerId}
        hasOwners={selection.hasOwners}
        onOwnerChange={setters.setOwnerId}
        onAddOwner={onAddOwner}
      />
      <AssetServiceNotesFields
        serviceName={values.serviceName}
        notes={values.notes}
        onServiceChange={setters.setServiceName}
        onNotesChange={setters.setNotes}
      />
      {submitError && !expiryHasError ? (
        <FormError message={submitError} />
      ) : null}
      <FormActions
        isSaving={isSaving}
        saveLabel={SAVE_ASSET}
        onCancel={onCancel}
        saveDisabled={!canSave}
      />
    </form>
  );
}
