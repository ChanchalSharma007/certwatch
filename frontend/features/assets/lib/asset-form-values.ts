import type {
  AssetType,
  AssetView,
  AssetWrite,
  Environment,
  Owner,
  ProjectView,
} from "../../../shared/types/certwatch.ts";

export const DEFAULT_ASSET_TYPE: AssetType = "certificate";
export const DEFAULT_ENVIRONMENT: Environment = "prod";

export type AssetFormSource = {
  initialAsset?: AssetView;
  owners: Owner[];
  projects: ProjectView[];
  lockedOwnerId: number | null;
};

export type AssetFormValues = {
  name: string;
  assetType: AssetType;
  environment: Environment;
  expiryDate: string;
  projectId: string;
  ownerId: string;
  serviceName: string;
  notes: string;
};

export type AssetFormSelection = {
  visibleProjects: ProjectView[];
  selectedProjectId: string;
  selectedOwnerId: string;
  hasOwners: boolean;
  hasProjects: boolean;
};

export function initialAssetFormValues({
  initialAsset,
  owners,
  projects,
  lockedOwnerId,
}: AssetFormSource): AssetFormValues {
  const visibleProjects = projectsForOwner(projects, lockedOwnerId);
  return {
    name: initialAsset?.name ?? "",
    assetType: initialAsset?.asset_type ?? DEFAULT_ASSET_TYPE,
    environment: initialAsset?.environment ?? DEFAULT_ENVIRONMENT,
    expiryDate: initialAsset?.expiry_date ?? "",
    projectId: String(initialAsset?.project_id ?? visibleProjects[0]?.id ?? ""),
    ownerId: String(initialAsset?.owner_id ?? lockedOwnerId ?? owners[0]?.id ?? ""),
    serviceName: initialAsset?.service_name ?? "",
    notes: initialAsset?.notes ?? "",
  };
}

export function assetFormSelection(
  values: AssetFormValues,
  { owners, projects, lockedOwnerId }: AssetFormSource,
): AssetFormSelection {
  const visibleProjects = projectsForOwner(projects, lockedOwnerId);
  const selectedProjectId = values.projectId || String(visibleProjects[0]?.id ?? "");
  return {
    visibleProjects,
    selectedProjectId,
    selectedOwnerId: ownerForProject({
      projects: visibleProjects,
      projectId: selectedProjectId,
      selectedOwnerId: values.ownerId,
      lockedOwnerId,
    }),
    hasOwners: lockedOwnerId !== null || owners.length > 0,
    hasProjects: visibleProjects.length > 0,
  };
}

export function assetWriteFrom(
  values: AssetFormValues,
  { selectedProjectId, selectedOwnerId }: AssetFormSelection,
): AssetWrite {
  return {
    name: values.name,
    asset_type: values.assetType,
    environment: values.environment,
    expiry_date: values.expiryDate,
    owner_id: Number(selectedOwnerId),
    project_id: Number(selectedProjectId),
    service_name: values.serviceName,
    notes: values.notes,
  };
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
