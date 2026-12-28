import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sampleProject } from "../../../test-support/project-samples.ts";
import {
  DEFAULT_ASSET_TYPE,
  DEFAULT_ENVIRONMENT,
} from "../../../shared/forms/form-messages.ts";
import type { AssetView, Owner } from "../../../shared/types/certwatch.ts";
import {
  assetFormSelection,
  assetWriteFrom,
  initialAssetFormValues,
  type AssetFormSource,
} from "./asset-form-values.ts";

const FIRST_OWNER_ID = 1;
const SECOND_OWNER_ID = 2;
const FIRST_PROJECT_ID = 10;
const SECOND_PROJECT_ID = 20;
const UNKNOWN_PROJECT_ID = "99";

const firstOwner: Owner = {
  id: FIRST_OWNER_ID,
  name: "Cara Payments",
  email: "cara@example.com",
  password: null,
};
const firstProject = sampleProject({ id: FIRST_PROJECT_ID, owner_id: FIRST_OWNER_ID });
const secondProject = sampleProject({
  id: SECOND_PROJECT_ID,
  owner_id: SECOND_OWNER_ID,
});

const savedAsset: AssetView = {
  id: 5,
  name: "api.company.com TLS",
  asset_type: "api_token",
  environment: "dev",
  expiry_date: "2027-01-31",
  owner_id: SECOND_OWNER_ID,
  owner_name: "Dev Platform",
  project_id: SECOND_PROJECT_ID,
  project_name: secondProject.name,
  service_name: "edge-gateway",
  notes: "Rotate yearly",
  status: "active",
  expiry_status: "OK",
  days_until_expiry: 30,
};

function formSource(overrides: Partial<AssetFormSource> = {}): AssetFormSource {
  return {
    owners: [firstOwner],
    projects: [firstProject, secondProject],
    lockedOwnerId: null,
    ...overrides,
  };
}

describe("initialAssetFormValues", () => {
  it("starts a new asset with the defaults and the first project and owner", () => {
    const values = initialAssetFormValues(formSource());

    assert.deepEqual(values, {
      name: "",
      assetType: DEFAULT_ASSET_TYPE,
      environment: DEFAULT_ENVIRONMENT,
      expiryDate: "",
      projectId: String(FIRST_PROJECT_ID),
      ownerId: String(FIRST_OWNER_ID),
      serviceName: "",
      notes: "",
    });
  });

  it("starts from the asset being edited", () => {
    const values = initialAssetFormValues(formSource({ initialAsset: savedAsset }));

    assert.deepEqual(values, {
      name: savedAsset.name,
      assetType: savedAsset.asset_type,
      environment: savedAsset.environment,
      expiryDate: savedAsset.expiry_date,
      projectId: String(savedAsset.project_id),
      ownerId: String(savedAsset.owner_id),
      serviceName: savedAsset.service_name,
      notes: savedAsset.notes,
    });
  });

  it("starts a locked owner on their own first project", () => {
    const values = initialAssetFormValues(formSource({ lockedOwnerId: SECOND_OWNER_ID }));

    assert.deepEqual(
      [values.projectId, values.ownerId],
      [String(SECOND_PROJECT_ID), String(SECOND_OWNER_ID)],
    );
  });

  it("leaves project and owner empty when there are none", () => {
    const values = initialAssetFormValues(formSource({ owners: [], projects: [] }));

    assert.deepEqual([values.projectId, values.ownerId], ["", ""]);
  });
});

describe("assetFormSelection", () => {
  it("falls back to the first project when none was chosen", () => {
    const values = initialAssetFormValues(formSource({ projects: [] }));

    const selection = assetFormSelection(values, formSource());

    assert.equal(selection.selectedProjectId, String(FIRST_PROJECT_ID));
  });

  it("uses the owner of the selected project", () => {
    const source = formSource();
    const values = {
      ...initialAssetFormValues(source),
      projectId: String(SECOND_PROJECT_ID),
    };

    const selection = assetFormSelection(values, source);

    assert.equal(selection.selectedOwnerId, String(SECOND_OWNER_ID));
  });

  it("keeps the chosen owner when the project is unknown", () => {
    const source = formSource();
    const values = {
      ...initialAssetFormValues(source),
      projectId: UNKNOWN_PROJECT_ID,
      ownerId: String(SECOND_OWNER_ID),
    };

    const selection = assetFormSelection(values, source);

    assert.equal(selection.selectedOwnerId, String(SECOND_OWNER_ID));
  });

  it("shows a locked owner only their own projects", () => {
    const source = formSource({ lockedOwnerId: SECOND_OWNER_ID });

    const selection = assetFormSelection(initialAssetFormValues(source), source);

    assert.deepEqual(selection.visibleProjects, [secondProject]);
  });

  it("counts a locked owner as an available owner", () => {
    const source = formSource({ owners: [], lockedOwnerId: SECOND_OWNER_ID });

    const selection = assetFormSelection(initialAssetFormValues(source), source);

    assert.equal(selection.hasOwners, true);
  });

  it("reports that no projects are available", () => {
    const source = formSource({ projects: [] });

    const selection = assetFormSelection(initialAssetFormValues(source), source);

    assert.equal(selection.hasProjects, false);
  });
});

describe("assetWriteFrom", () => {
  it("builds the asset payload from the form values and selection", () => {
    const source = formSource({ initialAsset: savedAsset });
    const values = initialAssetFormValues(source);

    const payload = assetWriteFrom(values, assetFormSelection(values, source));

    assert.deepEqual(payload, {
      name: savedAsset.name,
      asset_type: savedAsset.asset_type,
      environment: savedAsset.environment,
      expiry_date: savedAsset.expiry_date,
      owner_id: savedAsset.owner_id,
      project_id: savedAsset.project_id,
      service_name: savedAsset.service_name,
      notes: savedAsset.notes,
    });
  });
});
