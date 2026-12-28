import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROLE_ADMIN } from "../types/certwatch.ts";
import { isApiError } from "./api-error.ts";
import { parseAccount, parseLoginResult, parseLogout } from "./auth-payload.ts";

const UNKNOWN_ROLE = "visitor";

const SAMPLE_ACCOUNT = {
  id: 1,
  email: "admin@example.com",
  role: ROLE_ADMIN,
  owner_id: null,
  display_name: "Admin",
};

const SAMPLE_LOGIN = {
  token: "session-token",
  token_type: "bearer",
  expires_at: "2026-12-28T13:00:00Z",
  account: SAMPLE_ACCOUNT,
};

const SAMPLE_LOGOUT = { status: "signed_out" };

describe("parseLoginResult", () => {
  it("reads the token and the signed-in account", () => {
    assert.deepEqual(parseLoginResult(SAMPLE_LOGIN), SAMPLE_LOGIN);
  });
});

describe("parseAccount", () => {
  it("rejects an unknown role", () => {
    const payload = { ...SAMPLE_ACCOUNT, role: UNKNOWN_ROLE };

    assert.throws(() => parseAccount(payload), isApiError);
  });
});

describe("parseLogout", () => {
  it("reads the logout status", () => {
    assert.deepEqual(parseLogout(SAMPLE_LOGOUT), SAMPLE_LOGOUT);
  });
});
