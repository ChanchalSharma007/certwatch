import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { containsText } from "./contains-text.ts";

const SEARCHABLE_VALUES = ["Edge Gateway", "Alice Platform"];

describe("containsText", () => {
  it("finds the needle in any value regardless of that value's case", () => {
    assert.equal(containsText(SEARCHABLE_VALUES, "alice"), true);
  });

  it("reports no match when no value contains the needle", () => {
    assert.equal(containsText(SEARCHABLE_VALUES, "billing"), false);
  });

  it("reports no match for an empty list of values", () => {
    assert.equal(containsText([], "alice"), false);
  });
});
