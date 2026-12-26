const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAYS_PER_WEEK = 7;
export const CALENDAR_CELL_COUNT = 42;
const ISO_MONTH_OFFSET = 1;
const PAD_WIDTH = 2;

export const WEEKDAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type VisibleMonth = {
  year: number;
  monthIndex: number;
};

export type CalendarDay = {
  isoDate: string;
  dayNumber: number;
  isInVisibleMonth: boolean;
};

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  const parts = isoParts(value);
  const parsed = new Date(parts.year, parts.monthIndex, parts.dayNumber);
  return (
    parsed.getFullYear() === parts.year &&
    parsed.getMonth() === parts.monthIndex &&
    parsed.getDate() === parts.dayNumber
  );
}

export function todayIso(today: Date): string {
  return isoDateFromDate(today);
}

export function visibleMonthFromIso(isoDate: string, today: Date): VisibleMonth {
  if (!isIsoDate(isoDate)) {
    return { year: today.getFullYear(), monthIndex: today.getMonth() };
  }
  const parts = isoParts(isoDate);
  return { year: parts.year, monthIndex: parts.monthIndex };
}

export function shiftVisibleMonth(
  visible: VisibleMonth,
  monthDelta: number,
): VisibleMonth {
  const shifted = new Date(visible.year, visible.monthIndex + monthDelta, 1);
  return { year: shifted.getFullYear(), monthIndex: shifted.getMonth() };
}

export function monthTitle(visible: VisibleMonth): string {
  return `${MONTH_NAMES[visible.monthIndex]} ${visible.year}`;
}

export function calendarDays(visible: VisibleMonth): CalendarDay[] {
  const gridStart = firstGridDate(visible);
  return Array.from({ length: CALENDAR_CELL_COUNT }, (_, cellIndex) =>
    calendarDayAt(gridStart, cellIndex, visible),
  );
}

function isoParts(isoDate: string): {
  year: number;
  monthIndex: number;
  dayNumber: number;
} {
  const [yearText, monthText, dayText] = isoDate.split("-");
  return {
    year: Number(yearText),
    monthIndex: Number(monthText) - ISO_MONTH_OFFSET,
    dayNumber: Number(dayText),
  };
}

function isoDateFromDate(value: Date): string {
  return isoDateFromParts(value.getFullYear(), value.getMonth(), value.getDate());
}

function isoDateFromParts(year: number, monthIndex: number, dayNumber: number): string {
  const month = String(monthIndex + ISO_MONTH_OFFSET).padStart(PAD_WIDTH, "0");
  const day = String(dayNumber).padStart(PAD_WIDTH, "0");
  return `${year}-${month}-${day}`;
}

function firstGridDate(visible: VisibleMonth): Date {
  const firstOfMonth = new Date(visible.year, visible.monthIndex, 1);
  const mondayOffset = (firstOfMonth.getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return new Date(visible.year, visible.monthIndex, 1 - mondayOffset);
}

function calendarDayAt(
  gridStart: Date,
  cellIndex: number,
  visible: VisibleMonth,
): CalendarDay {
  const cellDate = new Date(
    gridStart.getFullYear(),
    gridStart.getMonth(),
    gridStart.getDate() + cellIndex,
  );
  return {
    isoDate: isoDateFromDate(cellDate),
    dayNumber: cellDate.getDate(),
    isInVisibleMonth:
      cellDate.getFullYear() === visible.year &&
      cellDate.getMonth() === visible.monthIndex,
  };
}
