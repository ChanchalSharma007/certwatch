import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DAYS_OVERDUE_SUFFIX,
  DAYS_REMAINING_SUFFIX,
  DUE_TODAY,
  ONE_DAY_OVERDUE,
  ONE_DAY_REMAINING,
  expiryTimingText,
} from "./timing.ts";

describe("expiryTimingText", () => {
  it("labels a same-day expiry as due today", () => {
    assert.equal(expiryTimingText(0), DUE_TODAY);
  });

  it("labels one remaining day in the singular", () => {
    assert.equal(expiryTimingText(1), ONE_DAY_REMAINING);
  });

  it("labels several remaining days", () => {
    assert.equal(expiryTimingText(12), `12 ${DAYS_REMAINING_SUFFIX}`);
  });

  it("labels one overdue day in the singular", () => {
    assert.equal(expiryTimingText(-1), ONE_DAY_OVERDUE);
  });

  it("labels several overdue days", () => {
    assert.equal(expiryTimingText(-3), `3 ${DAYS_OVERDUE_SUFFIX}`);
  });
});
