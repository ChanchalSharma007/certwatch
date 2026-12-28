import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calendarDays,
  isIsoDate,
  monthTitle,
  shiftVisibleMonth,
  todayIso,
  visibleMonthFromIso,
  WEEKDAY_LABELS,
  CALENDAR_CELL_COUNT,
} from "./calendar-month.ts";

const DECEMBER_2026 = { year: 2026, monthIndex: 11 };
const TODAY = new Date(2026, 11, 26);

describe("isIsoDate", () => {
  it("accepts a real YYYY-MM-DD date", () => {
    assert.equal(isIsoDate("2026-12-26"), true);
  });

  it("rejects a date that does not exist on the calendar", () => {
    assert.equal(isIsoDate("2026-02-31"), false);
  });

  it("rejects text that is not YYYY-MM-DD", () => {
    assert.equal(isIsoDate("26-12-2026"), false);
  });
});

describe("todayIso", () => {
  it("formats the local calendar day as YYYY-MM-DD", () => {
    assert.equal(todayIso(TODAY), "2026-12-26");
  });
});

describe("visibleMonthFromIso", () => {
  it("opens on the month of a selected date", () => {
    assert.deepEqual(visibleMonthFromIso("2027-01-06", TODAY), {
      year: 2027,
      monthIndex: 0,
    });
  });

  it("opens on the current month when no date is selected", () => {
    assert.deepEqual(visibleMonthFromIso("", TODAY), {
      year: 2026,
      monthIndex: 11,
    });
  });
});

describe("shiftVisibleMonth", () => {
  it("moves December forward into January of the next year", () => {
    assert.deepEqual(shiftVisibleMonth(DECEMBER_2026, 1), {
      year: 2027,
      monthIndex: 0,
    });
  });
});

describe("monthTitle", () => {
  it("names the visible month and year", () => {
    assert.equal(monthTitle(DECEMBER_2026), "December 2026");
  });
});

describe("calendarDays", () => {
  it("starts the week on Monday", () => {
    assert.equal(WEEKDAY_LABELS[0], "Mo");
    assert.equal(calendarDays(DECEMBER_2026)[0]?.isoDate, "2026-11-30");
  });

  it("marks days from the neighbouring months", () => {
    const firstDay = calendarDays(DECEMBER_2026)[0];
    assert.equal(firstDay?.isInVisibleMonth, false);
    assert.equal(calendarDays(DECEMBER_2026)[1]?.isoDate, "2026-12-01");
    assert.equal(calendarDays(DECEMBER_2026)[1]?.isInVisibleMonth, true);
  });

  it("fills a six-week grid", () => {
    assert.equal(calendarDays(DECEMBER_2026).length, CALENDAR_CELL_COUNT);
  });
});
