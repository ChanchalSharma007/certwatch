import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROUTES, assetHref } from "./routes.ts";

const ASSET_ID = 12;

describe("assetHref", () => {
  it("links to the detail page of the given asset", () => {
    const href = assetHref(ASSET_ID);

    assert.equal(href, `${ROUTES.assets}/${ASSET_ID}`);
  });
});
