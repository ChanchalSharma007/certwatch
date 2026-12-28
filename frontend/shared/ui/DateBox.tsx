"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { CalendarIcon } from "@/shared/ui/icons/NavIcons";
import { CalendarPanel } from "@/shared/ui/CalendarPanel";
import { CONTROL_CLASS, ERROR_CLASS } from "@/shared/ui/Field";
import {
  shiftVisibleMonth,
  todayIso,
  visibleMonthFromIso,
  type VisibleMonth,
} from "@/shared/ui/date/calendar-month";
import { dateBoxPanelPosition } from "@/shared/ui/date/date-box-position";
import { PLACEHOLDER_EXPIRY } from "@/shared/ui/ui-messages";

const PANEL_HEIGHT_PX = 332;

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
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});
  const [visibleMonth, setVisibleMonth] = useState<VisibleMonth>(() =>
    visibleMonthFromIso(value, new Date()),
  );

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
  }, [isOpen, visibleMonth]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handlePointerDown(event: MouseEvent) {
      if (isInsideDateBox(event.target, triggerRef.current, panelRef.current)) {
        return;
      }
      setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
      }
    }
    function handleViewportChange() {
      setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isOpen]);

  function openCalendar() {
    setVisibleMonth(visibleMonthFromIso(value, new Date()));
    setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
    setIsOpen(true);
  }

  function closeCalendar() {
    setIsOpen(false);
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

function measuredPanelStyle(
  trigger: HTMLButtonElement | null,
  panel: HTMLDivElement | null,
): CSSProperties {
  if (trigger === null) {
    return {};
  }
  const panelHeight = panel?.offsetHeight || PANEL_HEIGHT_PX;
  const position = dateBoxPanelPosition(
    trigger.getBoundingClientRect(),
    panelHeight,
    {
      width: window.innerWidth,
      height: window.innerHeight,
    },
  );
  return {
    top: position.top,
    left: position.left,
    width: position.width,
  };
}

function isInsideDateBox(
  target: EventTarget | null,
  trigger: HTMLButtonElement | null,
  panel: HTMLDivElement | null,
): boolean {
  if (!(target instanceof Node)) {
    return false;
  }
  return Boolean(trigger?.contains(target) || panel?.contains(target));
}
