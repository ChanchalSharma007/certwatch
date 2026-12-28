import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ASSET_NOT_FOUND_PREFIX,
  CHECK_CONNECTION,
  PROJECT_NOT_FOUND_PREFIX,
} from "./load-messages.ts";
import { isNotFoundMessage } from "./not-found-message.ts";

const MISSING_ID = 9;

describe("isNotFoundMessage", () => {
  it("recognises a message that starts with the prefix", () => {
    const error = `${ASSET_NOT_FOUND_PREFIX} ${MISSING_ID}`;

    assert.equal(isNotFoundMessage(error, ASSET_NOT_FOUND_PREFIX), true);
  });

  it("ignores a not-found message for another kind of record", () => {
    const error = `${PROJECT_NOT_FOUND_PREFIX} ${MISSING_ID}`;

    assert.equal(isNotFoundMessage(error, ASSET_NOT_FOUND_PREFIX), false);
  });

  it("ignores an unrelated error", () => {
    assert.equal(isNotFoundMessage(CHECK_CONNECTION, PROJECT_NOT_FOUND_PREFIX), false);
  });
});
