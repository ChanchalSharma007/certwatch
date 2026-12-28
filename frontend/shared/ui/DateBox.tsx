"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarIcon } from "@/shared/ui/icons/NavIcons";
import { CalendarPanel } from "@/shared/ui/CalendarPanel";
import { CONTROL_CLASS, ERROR_CLASS } from "@/shared/ui/Field";
import { useDismiss } from "@/shared/ui/useDismiss";
import {
  shiftVisibleMonth,
  todayIso,
  visibleMonthFromIso,
  type VisibleMonth,
} from "@/shared/ui/date/calendar-month";
import { useAnchoredPanelStyle } from "@/shared/ui/date/useAnchoredPanelStyle";
import { PLACEHOLDER_EXPIRY } from "@/shared/ui/ui-messages";

export function DateBox({
  value,
  onChange,
  placeholder = PLACEHOLDER_EXPIRY,
  hasError = false,
}: {
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState<VisibleMonth>(() =>
    visibleMonthFromIso(value, new Date()),
  );
  const { panelStyle, measurePanel } = useAnchoredPanelStyle({
    isOpen,
    triggerRef,
    panelRef,
    visibleMonth,
  });

  useDismiss({
    isOpen,
    containers: [triggerRef, panelRef],
    onDismiss: closeCalendar,
    onEscape: closeCalendarOnEscape,
  });

  function openCalendar() {
    setVisibleMonth(visibleMonthFromIso(value, new Date()));
    measurePanel();
    setIsOpen(true);
  }

  function closeCalendar() {
    setIsOpen(false);
  }

  function closeCalendarOnEscape(event: KeyboardEvent) {
    event.stopPropagation();
    closeCalendar();
  }

  function selectDay(isoDate: string) {
    onChange(isoDate);
    closeCalendar();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`${CONTROL_CLASS} flex items-center justify-between text-left ${
          hasError ? ERROR_CLASS : ""
        }`}
        onClick={() => (isOpen ? closeCalendar() : openCalendar())}
      >
        <span className={value ? "text-ink" : "text-muted"}>
          {value || placeholder}
        </span>
        <CalendarIcon className="h-4 w-4 text-muted" />
      </button>
      {isOpen
        ? createPortal(
            <CalendarPanel
              panelRef={panelRef}
              style={panelStyle}
              visibleMonth={visibleMonth}
              selectedIso={value}
              todayIso={todayIso(new Date())}
              onSelectDay={selectDay}
              onShiftMonth={(monthDelta) =>
                setVisibleMonth((current) => shiftVisibleMonth(current, monthDelta))
              }
            />,
            document.body,
          )
        : null}
    </>
  );
}
