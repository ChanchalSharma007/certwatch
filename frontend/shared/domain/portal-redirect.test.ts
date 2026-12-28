import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROUTES } from "../config/routes.ts";
import { ADMIN_HOME_PATH, OWNER_HOME_PATH } from "./portal-home.ts";
import { redirectFor } from "./portal-redirect.ts";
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

const STAY = { kind: "stay" };

function redirectTo(path: string) {
  return { kind: "redirect", path };
}

describe("redirectFor", () => {
  it("sends a signed-out visitor to the login page", () => {
    const redirect = redirectFor(null, OWNER_HOME_PATH);

    assert.deepEqual(redirect, redirectTo(ROUTES.login));
  });

  it("keeps a signed-out visitor on the login page", () => {
    const redirect = redirectFor(null, ROUTES.login);

    assert.deepEqual(redirect, STAY);
  });

  it("sends a signed-in account away from the login page to its home", () => {
    const redirect = redirectFor(OWNER, ROUTES.login);

    assert.deepEqual(redirect, redirectTo(OWNER_HOME_PATH));
  });

  it("sends an administrator back to the admin portal", () => {
    const redirect = redirectFor(ADMIN, OWNER_HOME_PATH);

    assert.deepEqual(redirect, redirectTo(ADMIN_HOME_PATH));
  });

  it("sends an owner away from the admin portal", () => {
    const redirect = redirectFor(OWNER, ADMIN_HOME_PATH);

    assert.deepEqual(redirect, redirectTo(OWNER_HOME_PATH));
  });

  it("keeps an owner on their own portal", () => {
    const redirect = redirectFor(OWNER, OWNER_HOME_PATH);

    assert.deepEqual(redirect, STAY);
  });

  it("keeps an administrator on the admin portal", () => {
    const redirect = redirectFor(ADMIN, ADMIN_HOME_PATH);

    assert.deepEqual(redirect, STAY);
  });
});
