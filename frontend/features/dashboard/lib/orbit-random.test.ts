import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createVisitSeed, unitFromKey } from "./orbit-random.ts";

const SAMPLE_KEY = "dueSoon-101";
const SAMPLE_SALT = 17;

describe("unitFromKey", () => {
  it("returns the same value for the same key and salt", () => {
    assert.equal(unitFromKey(SAMPLE_KEY, SAMPLE_SALT), unitFromKey(SAMPLE_KEY, SAMPLE_SALT));
  });

  it("returns a unit value between 0 and 1", () => {
    const unit = unitFromKey(SAMPLE_KEY, SAMPLE_SALT);
    assert.ok(unit >= 0);
    assert.ok(unit < 1);
  });

  it("changes when the key changes", () => {
    assert.notEqual(
      unitFromKey(SAMPLE_KEY, SAMPLE_SALT),
      unitFromKey("dueSoon-102", SAMPLE_SALT),
    );
  });
});

describe("createVisitSeed", () => {
  it("makes a new seed for each visit", () => {
    assert.notEqual(createVisitSeed(), createVisitSeed());
  });
});
