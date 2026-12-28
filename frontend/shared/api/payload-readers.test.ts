import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EXPIRY_STATUSES } from "../types/certwatch.ts";
import { isApiError } from "./api-error.ts";
import {
  asRecord,
  readArray,
  readExpiryStatus,
  readNullableNumber,
  readNumber,
  readString,
} from "./payload-readers.ts";

const KEY = "value";
const TEXT = "text";
const COUNT = 3;
const [KNOWN_STATUS] = EXPIRY_STATUSES;

describe("asRecord", () => {
  it("rejects an array", () => {
    assert.throws(() => asRecord([]), isApiError);
  });
});

describe("readArray", () => {
  it("rejects a record", () => {
    assert.throws(() => readArray({}), isApiError);
  });
});

describe("readString", () => {
  it("reads a text value", () => {
    assert.equal(readString({ [KEY]: TEXT }, KEY), TEXT);
  });

  it("rejects a number", () => {
    assert.throws(() => readString({ [KEY]: COUNT }, KEY), isApiError);
  });
});

describe("readNumber", () => {
  it("reads a number value", () => {
    assert.equal(readNumber({ [KEY]: COUNT }, KEY), COUNT);
  });

  it("rejects NaN", () => {
    assert.throws(() => readNumber({ [KEY]: Number.NaN }, KEY), isApiError);
  });
});

describe("readNullableNumber", () => {
  it("keeps an explicit null", () => {
    assert.equal(readNullableNumber({ [KEY]: null }, KEY), null);
  });

  it("rejects a missing value", () => {
    assert.throws(() => readNullableNumber({}, KEY), isApiError);
  });
});

describe("readExpiryStatus", () => {
  it("reads a known status", () => {
    assert.equal(readExpiryStatus(KNOWN_STATUS), KNOWN_STATUS);
  });

  it("rejects an unknown status", () => {
    assert.throws(() => readExpiryStatus(TEXT), isApiError);
  });
});
