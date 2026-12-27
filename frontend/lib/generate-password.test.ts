import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generatePassword } from "./generate-password.ts";

const MINIMUM_PASSWORD_LENGTH = 8;

describe("generatePassword", () => {
  it("returns a password long enough to sign in", () => {
    assert.equal(generatePassword().length >= MINIMUM_PASSWORD_LENGTH, true);
  });

  it("returns a different password on the next call", () => {
    assert.notEqual(generatePassword(), generatePassword());
  });
});
