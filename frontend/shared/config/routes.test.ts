import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PROJECT_QUERY_KEY, ROUTES, assetHref, azureSyncHref } from "./routes.ts";

const ASSET_ID = 12;
const PROJECT_ID = 7;

describe("assetHref", () => {
  it("links to the detail page of the given asset", () => {
    const href = assetHref(ASSET_ID);

    assert.equal(href, `${ROUTES.assets}/${ASSET_ID}`);
  });
});

describe("azureSyncHref", () => {
  it("opens the Azure sync explainer and carries the given project", () => {
    const href = azureSyncHref(PROJECT_ID);

    assert.equal(href, `${ROUTES.azureSync}?${PROJECT_QUERY_KEY}=${PROJECT_ID}`);
  });
});
