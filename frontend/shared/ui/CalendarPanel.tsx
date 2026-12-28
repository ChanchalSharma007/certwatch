"use client";

import type { CSSProperties, RefObject } from "react";
import {
  calendarDays,
  monthTitle,
  WEEKDAY_LABELS,
  type CalendarDay,
  type VisibleMonth,
} from "@/shared/ui/date/calendar-month";
import { CHOOSE_DATE, NEXT_MONTH, PREVIOUS_MONTH } from "@/shared/ui/ui-messages";

const PANEL_CLASS =
  "fixed z-50 rounded-3xl border border-white bg-white/90 p-3 shadow-[0_24px_80px_rgb(37_38_63_/_0.14)] backdrop-blur-xl";

export function CalendarPanel({
  panelRef,
  style,
  visibleMonth,
  selectedIso,
  todayIso,
  onSelectDay,
  onShiftMonth,
}: {
  panelRef: RefObject<HTMLDivElement | null>;
  style: CSSProperties;
  visibleMonth: VisibleMonth;
  selectedIso: string;
  todayIso: string;
  onSelectDay: (isoDate: string) => void;
  onShiftMonth: (monthDelta: number) => void;
}) {
  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={CHOOSE_DATE}
      className={PANEL_CLASS}
      style={style}
    >
      <MonthBar visibleMonth={visibleMonth} onShiftMonth={onShiftMonth} />
      <WeekdayHeader />
      <DayGrid
        days={calendarDays(visibleMonth)}
        selectedIso={selectedIso}
        todayIso={todayIso}
        onSelectDay={onSelectDay}
      />
    </div>
  );
}

function MonthBar({
  visibleMonth,
  onShiftMonth,
}: {
  visibleMonth: VisibleMonth;
  onShiftMonth: (monthDelta: number) => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <MonthShiftButton label={PREVIOUS_MONTH} onClick={() => onShiftMonth(-1)}>
        ‹
      </MonthShiftButton>
      <p className="text-sm font-semibold text-ink">{monthTitle(visibleMonth)}</p>
      <MonthShiftButton label={NEXT_MONTH} onClick={() => onShiftMonth(1)}>
        ›
      </MonthShiftButton>
    </div>
  );
}

function MonthShiftButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-lg text-ink hover:bg-white"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function WeekdayHeader() {
  return (
    <div className="mb-1 grid grid-cols-7 gap-1">
      {WEEKDAY_LABELS.map((label) => (
        <span
          key={label}
          className="py-1 text-center text-[11px] font-medium text-muted"
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function DayGrid({
  days,
  selectedIso,
  todayIso,
  onSelectDay,
}: {
  days: CalendarDay[];
  selectedIso: string;
  todayIso: string;
  onSelectDay: (isoDate: string) => void;
}) {
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((day) => (
        <DayButton
          key={day.isoDate}
          day={day}
          selectedIso={selectedIso}
          todayIso={todayIso}
          onSelectDay={onSelectDay}
        />
      ))}
    </div>
  );
}

function DayButton({
  day,
  selectedIso,
  todayIso,
  onSelectDay,
}: {
  day: CalendarDay;
  selectedIso: string;
  todayIso: string;
  onSelectDay: (isoDate: string) => void;
}) {
  return (
    <button
      type="button"
      className={`h-8 rounded-full text-sm ${dayClass(day, selectedIso, todayIso)}`}
      onClick={() => onSelectDay(day.isoDate)}
    >
      {day.dayNumber}
    </button>
  );
}

function dayClass(day: CalendarDay, selectedIso: string, todayIso: string): string {
  if (day.isoDate === selectedIso) {
    return "bg-ink font-medium text-white";
  }
  if (day.isoDate === todayIso) {
    return "bg-teal font-medium text-ink";
  }
  if (day.isInVisibleMonth) {
    return "text-ink hover:bg-white";
  }
  return "text-disabled hover:bg-white";
}
