import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reportOwnerId, visibleOwnersForAccount } from "./visible-owners.ts";
import type { Account, Owner } from "../types/certwatch.ts";

const OWNERS: Owner[] = [
  { id: 2, name: "Alice Platform", email: "alice@example.com" },
  { id: 3, name: "Bob Security", email: "bob@example.com" },
];

const ADMIN: Account = {
  id: 1,
  email: "admin@example.com",
  role: "admin",
  owner_id: null,
  display_name: "Administrator",
};

const ALICE: Account = {
  id: 2,
  email: "alice@example.com",
  role: "owner",
  owner_id: 2,
  display_name: "Alice Platform",
};

describe("visibleOwnersForAccount", () => {
  it("keeps every owner for an administrator", () => {
    assert.deepEqual(visibleOwnersForAccount(OWNERS, ADMIN), OWNERS);
  });

  it("keeps only the signed-in owner", () => {
    assert.deepEqual(visibleOwnersForAccount(OWNERS, ALICE), [OWNERS[0]]);
  });
});

describe("reportOwnerId", () => {
  it("keeps a requested owner for an administrator", () => {
    assert.deepEqual(reportOwnerId(OWNERS, 3, ADMIN), {
      kind: "owner",
      ownerId: 3,
    });
  });

  it("ignores another owner requested by a signed-in owner", () => {
    assert.deepEqual(reportOwnerId(OWNERS, 3, ALICE), {
      kind: "owner",
      ownerId: 2,
    });
  });
});
