import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ASSET_ERROR_FIELDS,
  EMAIL_ERROR_FIELD,
  EXPIRY_ERROR_FIELD,
  FORM_ERROR_FIELD,
  NAME_ERROR_FIELD,
  OWNER_ERROR_FIELDS,
  PASSWORD_ERROR_FIELD,
  errorFieldFor,
} from "./error-field.ts";

const UNRELATED_ERROR = "Something went wrong.";

function errorMentioning(...fields: string[]): string {
  return `Invalid ${fields.join(" and ")}.`;
}

describe("errorFieldFor", () => {
  it("places an asset error mentioning expiry on the expiry field", () => {
    const submitError = errorMentioning(EXPIRY_ERROR_FIELD);

    const fields = errorFieldFor(submitError, ASSET_ERROR_FIELDS);

    assert.deepEqual(fields, [EXPIRY_ERROR_FIELD]);
  });

  it("places any other asset error on the form", () => {
    const fields = errorFieldFor(UNRELATED_ERROR, ASSET_ERROR_FIELDS);

    assert.deepEqual(fields, [FORM_ERROR_FIELD]);
  });

  it("places an owner error mentioning email on the email field", () => {
    const submitError = errorMentioning(EMAIL_ERROR_FIELD);

    const fields = errorFieldFor(submitError, OWNER_ERROR_FIELDS);

    assert.deepEqual(fields, [EMAIL_ERROR_FIELD]);
  });

  it("places an owner error mentioning password on the password field", () => {
    const submitError = errorMentioning(PASSWORD_ERROR_FIELD);

    const fields = errorFieldFor(submitError, OWNER_ERROR_FIELDS);

    assert.deepEqual(fields, [PASSWORD_ERROR_FIELD]);
  });

  it("places an owner error on every field it mentions", () => {
    const submitError = errorMentioning(EMAIL_ERROR_FIELD, PASSWORD_ERROR_FIELD);

    const fields = errorFieldFor(submitError, OWNER_ERROR_FIELDS);

    assert.deepEqual(fields, [EMAIL_ERROR_FIELD, PASSWORD_ERROR_FIELD]);
  });

  it("places any other owner error on the name field", () => {
    const fields = errorFieldFor(UNRELATED_ERROR, OWNER_ERROR_FIELDS);

    assert.deepEqual(fields, [NAME_ERROR_FIELD]);
  });

  it("matches the field name regardless of letter case", () => {
    const submitError = errorMentioning(EMAIL_ERROR_FIELD.toUpperCase());

    const fields = errorFieldFor(submitError, OWNER_ERROR_FIELDS);

    assert.deepEqual(fields, [EMAIL_ERROR_FIELD]);
  });
});
