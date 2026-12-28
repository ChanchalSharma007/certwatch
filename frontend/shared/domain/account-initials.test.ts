import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accountInitials, FALLBACK_INITIALS } from "./account-initials.ts";

describe("accountInitials", () => {
  it("takes the first two letters of a person name", () => {
    assert.equal(accountInitials("Alice Platform"), "AL");
  });

  it("takes the first two letters of an email display name", () => {
    assert.equal(accountInitials("admin@example.com"), "AD");
  });

  it("uppercases a short name", () => {
    assert.equal(accountInitials("a"), "A");
  });

  it("falls back when the name is blank", () => {
    assert.equal(accountInitials("   "), FALLBACK_INITIALS);
  });
});
