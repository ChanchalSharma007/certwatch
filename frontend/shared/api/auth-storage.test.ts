import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  AFTER_FAKE_NOW,
  BEFORE_FAKE_NOW,
  FAKE_NOW,
  installFakeBrowser,
  removeFakeBrowser,
  type FakeBrowser,
} from "../../test-support/fake-browser.ts";
import { TOKEN_EXPIRES_AT_KEY, TOKEN_STORAGE_KEY } from "./auth-keys.ts";
import {
  clearStoredLogin,
  dropExpiredLogin,
  readLiveToken,
  readStoredLogin,
  storeLogin,
} from "./auth-storage.ts";

const TOKEN = "session-token";
const NO_LOGIN = { token: "", expiresAt: "" };

describe("auth storage in the browser", () => {
  let browser: FakeBrowser;

  beforeEach(() => {
    browser = installFakeBrowser();
  });

  afterEach(removeFakeBrowser);

  it("reads back a stored login", () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);

    assert.deepEqual(readStoredLogin(), { token: TOKEN, expiresAt: AFTER_FAKE_NOW });
  });

  it("treats a login without an expiry as missing", () => {
    browser.stored.set(TOKEN_STORAGE_KEY, TOKEN);

    assert.deepEqual(readStoredLogin(), NO_LOGIN);
  });

  it("treats a login without a token as missing", () => {
    browser.stored.set(TOKEN_EXPIRES_AT_KEY, AFTER_FAKE_NOW);

    assert.deepEqual(readStoredLogin(), NO_LOGIN);
  });

  it("removes both stored values when the login is cleared", () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);

    clearStoredLogin();

    assert.equal(browser.stored.size, 0);
  });

  it("returns the token while the login is still valid", () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);

    assert.equal(readLiveToken(), TOKEN);
  });

  it("returns no token once the expiry time is reached", () => {
    storeLogin(TOKEN, FAKE_NOW);

    assert.equal(readLiveToken(), "");
  });

  it("returns no token when the expiry time cannot be read", () => {
    storeLogin(TOKEN, "not-a-date");

    assert.equal(readLiveToken(), "");
  });

  it("drops an expired login from storage", () => {
    storeLogin(TOKEN, BEFORE_FAKE_NOW);

    dropExpiredLogin();

    assert.equal(browser.stored.size, 0);
  });

  it("keeps a valid login in storage", () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);

    dropExpiredLogin();

    assert.equal(readStoredLogin().token, TOKEN);
  });
});

describe("auth storage outside the browser", () => {
  it("ignores writes and reports no login", () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);
    clearStoredLogin();
    dropExpiredLogin();

    assert.deepEqual(readStoredLogin(), NO_LOGIN);
  });
});
