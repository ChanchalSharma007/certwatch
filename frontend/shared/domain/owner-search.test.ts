import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  matchingOwners,
  ownersAvailableForHandover,
} from "./owner-search.ts";
import type { Owner } from "../types/certwatch.ts";

const ALICE: Owner = {
  id: 1,
  name: "Alice Platform",
  email: "alice@example.com",
  password: null,
};

const BOB: Owner = {
  id: 2,
  name: "Bob Security",
  email: "bob@example.com",
  password: null,
};

describe("ownersAvailableForHandover", () => {
  it("leaves out the current owner", () => {
    assert.deepEqual(ownersAvailableForHandover([ALICE, BOB], ALICE.id), [BOB]);
  });
});

describe("matchingOwners", () => {
  it("matches a name or email without calling a search endpoint", () => {
    assert.deepEqual(matchingOwners([ALICE, BOB], "security"), [BOB]);
    assert.deepEqual(matchingOwners([ALICE, BOB], "ALICE@"), [ALICE]);
  });

  it("ignores whitespace-only search text", () => {
    assert.deepEqual(matchingOwners([ALICE, BOB], "  "), [ALICE, BOB]);
  });
});
