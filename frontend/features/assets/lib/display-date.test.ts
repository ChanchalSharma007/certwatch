import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDisplayDate, formatRenewedOn } from "./display-date.ts";

const APRIL_EXPIRY = "2027-04-17";
const RENEWED_ON = "2026-12-26";

describe("formatDisplayDate", () => {
  it("writes the day, short month name, and year", () => {
    assert.equal(formatDisplayDate(APRIL_EXPIRY), "17 Apr 2027");
  });
});

describe("formatRenewedOn", () => {
  it("adds the local clock time in AM or PM", () => {
    const renewedAt = localAfternoonStamp();

    assert.equal(
      formatRenewedOn(RENEWED_ON, renewedAt),
      "26 Dec 2026, 4:12 PM",
    );
  });

  it("keeps midnight as 12 AM", () => {
    const renewedAt = localMidnightStamp();

    assert.equal(
      formatRenewedOn(RENEWED_ON, renewedAt),
      "26 Dec 2026, 12:00 AM",
    );
  });

  it("shows the date alone when the timestamp cannot be read", () => {
    assert.equal(formatRenewedOn(RENEWED_ON, "not-a-time"), "26 Dec 2026");
  });
});

function localAfternoonStamp(): string {
  return new Date(2026, 11, 26, 16, 12).toISOString();
}

function localMidnightStamp(): string {
  return new Date(2026, 11, 26, 0, 0).toISOString();
}
