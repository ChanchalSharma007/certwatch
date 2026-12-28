"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

const ESCAPE_KEY = "Escape";

type Container = RefObject<HTMLElement | null>;

export function useDismiss({
  isOpen,
  containers,
  onDismiss,
  onEscape = onDismiss,
}: {
  isOpen: boolean;
  containers: readonly Container[];
  onDismiss: () => void;
  onEscape?: (event: KeyboardEvent) => void;
}) {
  const dismissOnOutsidePointer = useEffectEvent((event: MouseEvent) => {
    if (!isInsideAnyContainer(containers, event.target)) {
      onDismiss();
    }
  });

  const dismissOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === ESCAPE_KEY) {
      onEscape(event);
    }
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handlePointerDown(event: MouseEvent) {
      dismissOnOutsidePointer(event);
    }
    function handleKeyDown(event: KeyboardEvent) {
      dismissOnEscape(event);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);
}

function isInsideAnyContainer(
  containers: readonly Container[],
  target: EventTarget | null,
): boolean {
  if (!(target instanceof Node)) {
    return false;
  }
  return containers.some((container) => container.current?.contains(target));
}
