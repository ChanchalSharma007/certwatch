import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  answerWith,
  answerWithText,
  failToConnect,
  restoreFetch,
} from "../../test-support/fake-api.ts";
import {
  AFTER_FAKE_NOW,
  installFakeBrowser,
  removeFakeBrowser,
  type FakeBrowser,
} from "../../test-support/fake-browser.ts";
import { apiGet, apiPost } from "./api-client.ts";
import { NO_HTTP_STATUS, isApiError } from "./api-error.ts";
import { API_RESPONSE_INVALID, API_UNREACHABLE } from "./api-messages.ts";
import { AUTH_LOGIN_PATH, OWNERS_PATH } from "./api-paths.ts";
import { ROUTES } from "../config/routes.ts";
import { UNAUTHORIZED_STATUS } from "./auth-keys.ts";
import { readLiveToken, storeLogin } from "./auth-storage.ts";

const TOKEN = "session-token";
const FAILURE_DETAIL = "Owner not found.";
const NOT_FOUND_STATUS = 404;
const BAD_GATEWAY_STATUS = 502;
const NOT_JSON = "<html></html>";

describe("api client errors", () => {
  let browser: FakeBrowser;

  beforeEach(() => {
    browser = installFakeBrowser();
    storeLogin(TOKEN, AFTER_FAKE_NOW);
  });

  afterEach(() => {
    restoreFetch();
    removeFakeBrowser();
  });

  it("reports an unreachable API when the request cannot be sent", async () => {
    failToConnect();

    await assert.rejects(apiGet(OWNERS_PATH), apiErrorWith(API_UNREACHABLE, NO_HTTP_STATUS));
  });

  it("keeps the connection failure as the cause of an unreachable API", async () => {
    failToConnect();

    await assert.rejects(
      apiGet(OWNERS_PATH),
      (error: unknown) => isApiError(error) && error.cause instanceof TypeError,
    );
  });

  it("reports an invalid response when the body is not JSON", async () => {
    answerWithText(NOT_JSON, BAD_GATEWAY_STATUS);

    await assert.rejects(
      apiGet(OWNERS_PATH),
      apiErrorWith(API_RESPONSE_INVALID, BAD_GATEWAY_STATUS),
    );
  });

  it("keeps the parse failure as the cause of an invalid response", async () => {
    answerWithText(NOT_JSON, BAD_GATEWAY_STATUS);

    await assert.rejects(
      apiGet(OWNERS_PATH),
      (error: unknown) => isApiError(error) && error.cause instanceof SyntaxError,
    );
  });

  it("passes on the detail and status of a failed response", async () => {
    answerWith({ detail: FAILURE_DETAIL }, NOT_FOUND_STATUS);

    await assert.rejects(apiGet(OWNERS_PATH), apiErrorWith(FAILURE_DETAIL, NOT_FOUND_STATUS));
    assert.equal(readLiveToken(), TOKEN);
  });

  it("reports an invalid response when a failure has no detail", async () => {
    answerWith({}, BAD_GATEWAY_STATUS);

    await assert.rejects(
      apiGet(OWNERS_PATH),
      apiErrorWith(API_RESPONSE_INVALID, BAD_GATEWAY_STATUS),
    );
  });

  it("signs out and opens the login page when the session is rejected", async () => {
    answerWith({ detail: FAILURE_DETAIL }, UNAUTHORIZED_STATUS);

    await assert.rejects(apiGet(OWNERS_PATH), isApiError);

    assert.equal(browser.stored.size, 0);
    assert.deepEqual(browser.visitedPaths, [ROUTES.login]);
  });

  it("stays on the login page when it is already open", async () => {
    browser.location.pathname = ROUTES.login;
    answerWith({ detail: FAILURE_DETAIL }, UNAUTHORIZED_STATUS);

    await assert.rejects(apiGet(OWNERS_PATH), isApiError);

    assert.equal(browser.stored.size, 0);
    assert.deepEqual(browser.visitedPaths, []);
  });

  it("keeps the stored login when a public request is rejected", async () => {
    answerWith({ detail: FAILURE_DETAIL }, UNAUTHORIZED_STATUS);

    await assert.rejects(apiPost(AUTH_LOGIN_PATH, {}), isApiError);

    assert.equal(readLiveToken(), TOKEN);
    assert.deepEqual(browser.visitedPaths, []);
  });

  it("allows a new GET after a failed one", async () => {
    failToConnect();
    await assert.rejects(apiGet(OWNERS_PATH), isApiError);
    restoreFetch();
    answerWith([]);

    assert.deepEqual(await apiGet(OWNERS_PATH), []);
  });
});

function apiErrorWith(detail: string, status: number) {
  return (error: unknown) =>
    isApiError(error) && error.detail === detail && error.status === status;
}
