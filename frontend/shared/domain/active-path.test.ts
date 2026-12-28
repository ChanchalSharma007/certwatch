import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROUTES, assetHref } from "../config/routes.ts";
import { isActivePath } from "./active-path.ts";

const ASSET_ID = 12;

describe("isActivePath", () => {
  it("marks Projects active on the projects list", () => {
    assert.equal(isActivePath(ROUTES.projects, ROUTES.projects), true);
  });

  it("marks Projects active while viewing one project's assets", () => {
    assert.equal(isActivePath(ROUTES.assets, ROUTES.projects), true);
  });

  it("marks Projects active on asset detail", () => {
    assert.equal(isActivePath(assetHref(ASSET_ID), ROUTES.projects), true);
  });

  it("marks Projects active on the Azure sync explainer", () => {
    assert.equal(isActivePath(ROUTES.azureSync, ROUTES.projects), true);
  });

  it("leaves Projects inactive on Radar", () => {
    assert.equal(isActivePath(ROUTES.radar, ROUTES.projects), false);
  });
});
