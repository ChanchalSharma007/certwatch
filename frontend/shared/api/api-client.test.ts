import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { answerWith, answerWithText, restoreFetch } from "../../test-support/fake-api.ts";
import {
  AFTER_FAKE_NOW,
  BEFORE_FAKE_NOW,
  installFakeBrowser,
  removeFakeBrowser,
  type FakeBrowser,
} from "../../test-support/fake-browser.ts";
import { apiDelete, apiGet, apiPost, apiPut } from "./api-client.ts";
import {
  API_PROXY_PREFIX,
  AUTH_LOGIN_PATH,
  AUTH_LOGOUT_PATH,
  HEALTH_PATH,
  OWNERS_PATH,
  assetPath,
  ownerPath,
} from "./api-paths.ts";
import { AUTHORIZATION_HEADER, BEARER_PREFIX } from "./auth-keys.ts";
import { storeLogin } from "./auth-storage.ts";

const TOKEN = "session-token";
const OWNER = { id: 1, name: "Cara Payments" };
const ASSET_ID = 4;

describe("api client requests", () => {
  let browser: FakeBrowser;

  beforeEach(() => {
    browser = installFakeBrowser();
  });

  afterEach(() => {
    restoreFetch();
    removeFakeBrowser();
  });

  it("sends a GET through the API proxy and returns the payload", async () => {
    const sent = answerWith([OWNER]);

    const payload = await apiGet(OWNERS_PATH);

    assert.equal(sent[0]?.url, `${API_PROXY_PREFIX}${OWNERS_PATH}`);
    assert.equal(sent[0]?.method, "GET");
    assert.deepEqual(payload, [OWNER]);
  });

  it("shares one request between identical GETs in flight", async () => {
    const sent = answerWith([OWNER]);

    const payloads = await Promise.all([apiGet(OWNERS_PATH), apiGet(OWNERS_PATH)]);

    assert.equal(sent.length, 1);
    assert.deepEqual(payloads, [[OWNER], [OWNER]]);
  });

  it("sends a new GET once the earlier one has finished", async () => {
    const sent = answerWith([OWNER]);

    await apiGet(OWNERS_PATH);
    await apiGet(OWNERS_PATH);

    assert.equal(sent.length, 2);
  });

  it("sends a POST body as JSON", async () => {
    const sent = answerWith(OWNER);

    await apiPost(OWNERS_PATH, OWNER);

    assert.equal(sent[0]?.method, "POST");
    assert.equal(sent[0]?.body, JSON.stringify(OWNER));
    assert.equal(sent[0]?.headers.get("Content-Type"), "application/json");
  });

  it("sends no body for a POST without one", async () => {
    const sent = answerWith({});

    await apiPost(AUTH_LOGOUT_PATH);

    assert.equal(sent[0]?.body, undefined);
    assert.equal(sent[0]?.headers.has("Content-Type"), false);
  });

  it("sends a PUT body as JSON", async () => {
    const sent = answerWith(OWNER);

    await apiPut(ownerPath(OWNER.id), OWNER);

    assert.equal(sent[0]?.method, "PUT");
    assert.equal(sent[0]?.body, JSON.stringify(OWNER));
  });

  it("sends a DELETE without a body", async () => {
    const sent = answerWithText("");

    await apiDelete(assetPath(ASSET_ID));

    assert.equal(sent[0]?.url, `${API_PROXY_PREFIX}${assetPath(ASSET_ID)}`);
    assert.equal(sent[0]?.method, "DELETE");
    assert.equal(sent[0]?.body, undefined);
  });

  it("reads an empty response as an empty object", async () => {
    answerWithText("");

    assert.deepEqual(await apiGet(OWNERS_PATH), {});
  });

  it("attaches a live token to protected requests", async () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);
    const sent = answerWith([OWNER]);

    await apiGet(OWNERS_PATH);

    assert.equal(sent[0]?.headers.get(AUTHORIZATION_HEADER), `${BEARER_PREFIX}${TOKEN}`);
  });

  it("leaves the token off public requests", async () => {
    storeLogin(TOKEN, AFTER_FAKE_NOW);
    const sent = answerWith({});

    await apiGet(HEALTH_PATH);
    await apiPost(AUTH_LOGIN_PATH, {});

    assert.ok(sent.every((request) => !request.headers.has(AUTHORIZATION_HEADER)));
  });

  it("drops an expired token before sending the request", async () => {
    storeLogin(TOKEN, BEFORE_FAKE_NOW);
    const sent = answerWith([OWNER]);

    await apiGet(OWNERS_PATH);

    assert.equal(sent[0]?.headers.has(AUTHORIZATION_HEADER), false);
    assert.equal(browser.stored.size, 0);
  });
});
