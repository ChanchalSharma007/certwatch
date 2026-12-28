import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isOneOf } from "./is-one-of.ts";
import { EXPIRY_STATUSES } from "../types/certwatch.ts";

describe("isOneOf", () => {
  it("accepts a value from the allowed list", () => {
    const [allowedStatus] = EXPIRY_STATUSES;

    assert.equal(isOneOf(EXPIRY_STATUSES, allowedStatus), true);
  });

  it("rejects text outside the allowed list", () => {
    assert.equal(isOneOf(EXPIRY_STATUSES, "unknown"), false);
  });

  it("rejects a value that is not text", () => {
    assert.equal(isOneOf(EXPIRY_STATUSES, EXPIRY_STATUSES.length), false);
  });
});
