import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EXPIRY_STATUSES } from "../types/certwatch.ts";
import { EXPIRY_TONE_FILL, EXPIRY_TONE_TEXT, expiryTone } from "./expiry-tone.ts";

describe("expiryTone", () => {
  it("shows overdue items as expired", () => {
    assert.equal(expiryTone("OVERDUE"), "expired");
  });

  it("shows due-soon items as due soon", () => {
    assert.equal(expiryTone("DUE_SOON"), "dueSoon");
  });

  it("shows healthy items as safe", () => {
    assert.equal(expiryTone("OK"), "safe");
  });

  it("has a text and a fill style for every expiry status", () => {
    for (const status of EXPIRY_STATUSES) {
      const tone = expiryTone(status);

      assert.ok(EXPIRY_TONE_TEXT[tone]);
      assert.ok(EXPIRY_TONE_FILL[tone]);
    }
  });
});
