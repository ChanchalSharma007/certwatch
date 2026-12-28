"use client";

import {
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import type { VisibleMonth } from "@/shared/ui/date/calendar-month";
import { dateBoxPanelPosition } from "@/shared/ui/date/date-box-position";

const PANEL_HEIGHT_PX = 332;

export function useAnchoredPanelStyle({
  isOpen,
  triggerRef,
  panelRef,
  visibleMonth,
}: {
  isOpen: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  visibleMonth: VisibleMonth;
}) {
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
  }, [isOpen, visibleMonth, triggerRef, panelRef]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handleViewportChange() {
      setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
    }
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isOpen, triggerRef, panelRef]);

  function measurePanel() {
    setPanelStyle(measuredPanelStyle(triggerRef.current, panelRef.current));
  }

  return { panelStyle, measurePanel };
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
