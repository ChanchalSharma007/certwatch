import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ADMIN_HOME_PATH,
  OWNER_HOME_PATH,
  homePathForAccount,
  shouldLeaveAdminPortal,
  shouldLeaveOwnerPortal,
} from "./portal-home.ts";
import type { Account } from "../types/certwatch.ts";

const ADMIN: Account = {
  id: 1,
  email: "admin@example.com",
  role: "admin",
  owner_id: null,
  display_name: "Administrator",
};

const OWNER: Account = {
  id: 2,
  email: "alice@example.com",
  role: "owner",
  owner_id: 2,
  display_name: "Alice Platform",
};

describe("homePathForAccount", () => {
  it("sends an administrator to the owners page", () => {
    assert.equal(homePathForAccount(ADMIN), ADMIN_HOME_PATH);
  });

  it("sends an owner to radar", () => {
    assert.equal(homePathForAccount(OWNER), OWNER_HOME_PATH);
  });
});

describe("shouldLeaveAdminPortal", () => {
  it("keeps an administrator on the owners page", () => {
    assert.equal(shouldLeaveAdminPortal(ADMIN, ADMIN_HOME_PATH), false);
  });

  it("moves an administrator away from radar", () => {
    assert.equal(shouldLeaveAdminPortal(ADMIN, OWNER_HOME_PATH), true);
  });
});

describe("shouldLeaveOwnerPortal", () => {
  it("moves an owner away from the owners page", () => {
    assert.equal(shouldLeaveOwnerPortal(OWNER, ADMIN_HOME_PATH), true);
  });

  it("keeps an owner on radar", () => {
    assert.equal(shouldLeaveOwnerPortal(OWNER, OWNER_HOME_PATH), false);
  });
});
