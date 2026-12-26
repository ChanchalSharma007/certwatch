"use client";

import { Button } from "@/components/ui/Button";
import { DateBox } from "@/components/ui/DateBox";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { ASSET_TYPE_LABELS, ENVIRONMENT_LABELS } from "@/lib/labels";
import { parseAssetType, parseEnvironment } from "@/lib/asset-values";
import {
  ADD_OWNER_PLAIN,
  ADD_PROJECT_PLAIN,
  FIELD_ENVIRONMENT,
  FIELD_EXPIRY,
  FIELD_NAME,
  FIELD_NOTES,
  FIELD_OWNER,
  FIELD_PROJECT,
  FIELD_SERVICE,
  FIELD_TYPE,
  NEED_OWNER_FIRST,
  NEED_PROJECT_FIRST,
  NOTES_HELPER,
  NO_OWNERS_AVAILABLE,
  NO_PROJECTS_AVAILABLE,
  PLACEHOLDER_ASSET_NAME,
  PLACEHOLDER_NOTES,
  PLACEHOLDER_SERVICE,
} from "@/components/forms/form-messages";
import {
  ASSET_TYPES,
  ENVIRONMENTS,
  type AssetType,
  type Environment,
  type Owner,
  type ProjectView,
} from "@/types/certwatch";

export function AssetNameField({
  name,
  onNameChange,
}: {
  name: string;
  onNameChange: (name: string) => void;
}) {
  return (
    <Field label={FIELD_NAME}>
      <TextInput
        value={name}
        placeholder={PLACEHOLDER_ASSET_NAME}
        onChange={(event) => onNameChange(event.target.value)}
      />
    </Field>
  );
}

export function AssetTypeEnvironmentFields({
  assetType,
  environment,
  onAssetTypeChange,
  onEnvironmentChange,
}: {
  assetType: AssetType;
  environment: Environment;
  onAssetTypeChange: (assetType: AssetType) => void;
  onEnvironmentChange: (environment: Environment) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label={FIELD_TYPE}>
        <SelectInput
          value={assetType}
          onChange={(event) =>
            onAssetTypeChange(parseAssetType(event.target.value, assetType))
          }
        >
          {ASSET_TYPES.map((type) => (
            <option key={type} value={type}>
              {ASSET_TYPE_LABELS[type]}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label={FIELD_ENVIRONMENT}>
        <SelectInput
          value={environment}
          onChange={(event) =>
            onEnvironmentChange(parseEnvironment(event.target.value, environment))
          }
        >
          {ENVIRONMENTS.map((value) => (
            <option key={value} value={value}>
              {ENVIRONMENT_LABELS[value]}
            </option>
          ))}
        </SelectInput>
      </Field>
    </div>
  );
}

export function AssetExpiryField({
  expiryDate,
  submitError,
  expiryHasError,
  onExpiryChange,
}: {
  expiryDate: string;
  submitError: string;
  expiryHasError: boolean;
  onExpiryChange: (expiryDate: string) => void;
}) {
  return (
    <Field label={FIELD_EXPIRY} error={expiryHasError ? submitError : undefined}>
      <DateBox
        value={expiryDate}
        hasError={expiryHasError}
        onChange={onExpiryChange}
      />
    </Field>
  );
}

export function AssetProjectField({
  visibleProjects,
  selectedProjectId,
  lockedOwnerId,
  hasProjects,
  onProjectChange,
  onAddProject,
}: {
  visibleProjects: ProjectView[];
  selectedProjectId: string;
  lockedOwnerId: number | null;
  hasProjects: boolean;
  onProjectChange: (projectId: string) => void;
  onAddProject: () => void;
}) {
  return (
    <>
      <Field
        label={FIELD_PROJECT}
        hint={hasProjects ? undefined : NEED_PROJECT_FIRST}
      >
        <SelectInput
          value={selectedProjectId}
          disabled={!hasProjects}
          onChange={(event) => onProjectChange(event.target.value)}
        >
          {hasProjects ? (
            visibleProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
                {lockedOwnerId === null ? ` · ${project.owner_name}` : ""}
              </option>
            ))
          ) : (
            <option value="">{NO_PROJECTS_AVAILABLE}</option>
          )}
        </SelectInput>
      </Field>
      {hasProjects ? null : (
        <Button variant="secondary" onClick={onAddProject}>
          {ADD_PROJECT_PLAIN}
        </Button>
      )}
    </>
  );
}

export function AssetOwnerField({
  owners,
  selectedOwnerId,
  lockedOwnerId,
  hasOwners,
  onOwnerChange,
  onAddOwner,
}: {
  owners: Owner[];
  selectedOwnerId: string;
  lockedOwnerId: number | null;
  hasOwners: boolean;
  onOwnerChange: (ownerId: string) => void;
  onAddOwner: (() => void) | null;
}) {
  if (lockedOwnerId !== null) {
    return null;
  }
  return (
    <>
      <Field
        label={FIELD_OWNER}
        hint={hasOwners ? undefined : NEED_OWNER_FIRST}
      >
        <SelectInput
          value={selectedOwnerId}
          disabled={!hasOwners}
          onChange={(event) => onOwnerChange(event.target.value)}
        >
          {hasOwners ? (
            owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} · {owner.email}
              </option>
            ))
          ) : (
            <option value="">{NO_OWNERS_AVAILABLE}</option>
          )}
        </SelectInput>
      </Field>
      {!hasOwners && onAddOwner ? (
        <Button variant="secondary" onClick={onAddOwner}>
          {ADD_OWNER_PLAIN}
        </Button>
      ) : null}
    </>
  );
}

export function AssetServiceNotesFields({
  serviceName,
  notes,
  onServiceChange,
  onNotesChange,
}: {
  serviceName: string;
  notes: string;
  onServiceChange: (serviceName: string) => void;
  onNotesChange: (notes: string) => void;
}) {
  return (
    <>
      <Field label={FIELD_SERVICE}>
        <TextInput
          value={serviceName}
          placeholder={PLACEHOLDER_SERVICE}
          onChange={(event) => onServiceChange(event.target.value)}
        />
      </Field>
      <Field label={FIELD_NOTES} hint={NOTES_HELPER}>
        <TextArea
          value={notes}
          placeholder={PLACEHOLDER_NOTES}
          onChange={(event) => onNotesChange(event.target.value)}
        />
      </Field>
    </>
  );
}
