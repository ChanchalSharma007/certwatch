import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isMissingIdError } from "./missing-id.ts";
import { parsePositiveId } from "./parse-id.ts";

describe("parsePositiveId", () => {
  it("reads a positive whole number", () => {
    assert.equal(parsePositiveId("12"), 12);
  });

  it("rejects a missing id", () => {
    assert.throws(() => parsePositiveId("abc"), isMissingIdError);
  });
});
