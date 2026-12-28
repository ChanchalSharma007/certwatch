import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isApiError } from "./api-error.ts";
import { parseOwner, parseOwners } from "./owner-payload.ts";

const OWNER_WITHOUT_PASSWORD = {
  id: 2,
  name: "Alice Platform",
  email: "alice@example.com",
};

const SAMPLE_OWNER = { ...OWNER_WITHOUT_PASSWORD, password: "owner-password" };

const NON_TEXT_PASSWORD = 42;

describe("parseOwners", () => {
  it("reads every owner in the list", () => {
    assert.deepEqual(parseOwners([SAMPLE_OWNER]), [SAMPLE_OWNER]);
  });
});

describe("parseOwner", () => {
  it("reads a missing password as no password", () => {
    assert.equal(parseOwner(OWNER_WITHOUT_PASSWORD).password, null);
  });

  it("rejects a password that is not text", () => {
    const payload = { ...SAMPLE_OWNER, password: NON_TEXT_PASSWORD };

    assert.throws(() => parseOwner(payload), isApiError);
  });
});
