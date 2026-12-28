import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROUTES } from "../../../shared/config/routes.ts";
import {
  projectAssetsHref,
  readProjectFilter,
} from "../../../shared/domain/project-filters.ts";
import { azureSyncTrail } from "./azure-sync-trail.ts";

const PROJECT_ID = 7;
const INVALID_PROJECT_ID = "nope";

describe("azureSyncTrail", () => {
  it("leads back to the same project's assets", () => {
    const projectFilter = readProjectFilter(String(PROJECT_ID));

    const trail = azureSyncTrail(projectFilter);

    assert.equal(trail.backHref, projectAssetsHref(PROJECT_ID));
  });

  it("links to the project's assets in the breadcrumbs", () => {
    const projectFilter = readProjectFilter(String(PROJECT_ID));

    const trail = azureSyncTrail(projectFilter);

    assert.ok(trail.crumbs.some((crumb) => crumb.href === projectAssetsHref(PROJECT_ID)));
  });

  it("leads back to Projects when the project id is missing", () => {
    const projectFilter = readProjectFilter(undefined);

    const trail = azureSyncTrail(projectFilter);

    assert.equal(trail.backHref, ROUTES.projects);
  });

  it("leads back to Projects when the project id is invalid", () => {
    const projectFilter = readProjectFilter(INVALID_PROJECT_ID);

    const trail = azureSyncTrail(projectFilter);

    assert.equal(trail.backHref, ROUTES.projects);
  });
});
