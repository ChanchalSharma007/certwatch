import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assetCountLabel,
  overdueBannerText,
  projectCountLabel,
} from "./dashboard-copy.ts";

describe("overdueBannerText", () => {
  it("uses the singular project wording", () => {
    assert.equal(
      overdueBannerText(1),
      "1 project has an item past expiry. Start there.",
    );
  });
});

describe("assetCountLabel", () => {
  it("uses the plural asset wording", () => {
    assert.equal(assetCountLabel(3), "3 assets");
  });
});

describe("projectCountLabel", () => {
  it("uses the singular project wording", () => {
    assert.equal(projectCountLabel(1), "1 project");
  });
});
