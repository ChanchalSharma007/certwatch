import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CHECK_CONNECTION } from "../loading/load-messages.ts";
import { ApiError } from "../api/api-error.ts";
import { submitOrReport } from "./submit-or-report.ts";

const SAVE_FAILURE = "Could not save the asset.";
const CONFLICT_STATUS = 409;
const SAVED_RECORD_ID = 1;

describe("submitOrReport", () => {
  it("runs the saved callback after a successful save", async () => {
    const steps: string[] = [];

    await submitOrReport(
      async () => {
        steps.push("save");
      },
      () => {
        steps.push("saved");
      },
      (message) => steps.push(message),
    );

    assert.deepEqual(steps, ["save", "saved"]);
  });

  it("accepts a save that resolves with the saved record", async () => {
    const steps: string[] = [];

    await submitOrReport(
      async () => SAVED_RECORD_ID,
      () => {
        steps.push("saved");
      },
      (message) => steps.push(message),
    );

    assert.deepEqual(steps, ["saved"]);
  });

  it("reports the API error detail when the save fails", async () => {
    const steps: string[] = [];

    await submitOrReport(
      () => Promise.reject(new ApiError(SAVE_FAILURE, CONFLICT_STATUS)),
      () => {
        steps.push("saved");
      },
      (message) => steps.push(message),
    );

    assert.deepEqual(steps, [SAVE_FAILURE]);
  });

  it("reports an error thrown by the saved callback", async () => {
    const reported: string[] = [];

    await submitOrReport(
      async () => undefined,
      () => Promise.reject(new Error(SAVE_FAILURE)),
      (message) => reported.push(message),
    );

    assert.deepEqual(reported, [SAVE_FAILURE]);
  });

  it("falls back to the connection hint for an unknown failure", async () => {
    const reported: string[] = [];

    await submitOrReport(
      () => Promise.reject(undefined),
      () => undefined,
      (message) => reported.push(message),
    );

    assert.deepEqual(reported, [CHECK_CONNECTION]);
  });
});
