import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ApiError } from "../../../shared/api/api-error.ts";
import {
  SUMMARY_ADDED,
  SUMMARY_IGNORED,
  SUMMARY_RENEWED,
  SUMMARY_SEPARATOR,
  SUMMARY_UNCHANGED,
  SUMMARY_UPDATED,
} from "../sync-mock-messages.ts";
import { parseSyncSummary, syncSummaryText, type SyncSummary } from "./sync-summary.ts";

const SUMMARY: SyncSummary = {
  added: 2,
  renewed: 1,
  updated: 0,
  unchanged: 4,
  ignored: 0,
};

const MAIN_COUNTS = [
  `2 ${SUMMARY_ADDED}`,
  `1 ${SUMMARY_RENEWED}`,
  `4 ${SUMMARY_UNCHANGED}`,
].join(SUMMARY_SEPARATOR);

describe("parseSyncSummary", () => {
  it("reads the counts returned by a sync", () => {
    const summary = parseSyncSummary({ ...SUMMARY });

    assert.deepEqual(summary, SUMMARY);
  });

  it("rejects a response that is missing counts", () => {
    assert.throws(() => parseSyncSummary({ added: 1 }), ApiError);
  });
});

describe("syncSummaryText", () => {
  it("lists the added, renewed and unchanged counts", () => {
    assert.equal(syncSummaryText(SUMMARY), MAIN_COUNTS);
  });

  it("mentions updated and skipped items when there are any", () => {
    const text = syncSummaryText({ ...SUMMARY, updated: 3, ignored: 5 });

    assert.equal(
      text,
      [MAIN_COUNTS, `3 ${SUMMARY_UPDATED}`, `5 ${SUMMARY_IGNORED}`].join(SUMMARY_SEPARATOR),
    );
  });
});
