const ISO_DATE_PARTS = 3;
const MONTH_INDEX_OFFSET = 1;
const HOURS_ON_TWELVE_HOUR_CLOCK = 12;
const MIDNIGHT_HOUR = 0;
const MINUTE_PAD_WIDTH = 2;
const AM_LABEL = "AM";
const PM_LABEL = "PM";
const DATE_TIME_SEPARATOR = ", ";

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== ISO_DATE_PARTS) {
    return isoDate;
  }
  const year = parts[0];
  const monthIndex = Number(parts[1]) - MONTH_INDEX_OFFSET;
  const dayNumber = Number(parts[2]);
  const monthName = MONTH_SHORT_NAMES[monthIndex];
  if (monthName === undefined || Number.isNaN(dayNumber)) {
    return isoDate;
  }
  return `${dayNumber} ${monthName} ${year}`;
}

export function formatRenewedOn(renewedOn: string, renewedAt: string): string {
  const displayDate = formatDisplayDate(renewedOn);
  const displayTime = formatDisplayTime(renewedAt);
  if (displayTime === "") {
    return displayDate;
  }
  return `${displayDate}${DATE_TIME_SEPARATOR}${displayTime}`;
}

function formatDisplayTime(renewedAt: string): string {
  const instant = new Date(renewedAt);
  if (Number.isNaN(instant.getTime())) {
    return "";
  }
  const hours24 = instant.getHours();
  const period = hours24 < HOURS_ON_TWELVE_HOUR_CLOCK ? AM_LABEL : PM_LABEL;
  const hours12 = hoursOnTwelveHourClock(hours24);
  const minutes = String(instant.getMinutes()).padStart(MINUTE_PAD_WIDTH, "0");
  return `${hours12}:${minutes} ${period}`;
}

function hoursOnTwelveHourClock(hours24: number): number {
  const remainder = hours24 % HOURS_ON_TWELVE_HOUR_CLOCK;
  if (remainder === MIDNIGHT_HOUR) {
    return HOURS_ON_TWELVE_HOUR_CLOCK;
  }
  return remainder;
}
