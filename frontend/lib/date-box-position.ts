const PANEL_GAP_PX = 8;
const VIEWPORT_INSET_PX = 8;

export type PanelBox = {
  top: number;
  left: number;
  width: number;
};

export function dateBoxPanelPosition(
  trigger: { top: number; bottom: number; left: number; width: number },
  panelHeight: number,
  viewport: { width: number; height: number },
): PanelBox {
  const width = Math.min(trigger.width, viewport.width - VIEWPORT_INSET_PX * 2);
  const left = clamp(
    trigger.left,
    VIEWPORT_INSET_PX,
    viewport.width - width - VIEWPORT_INSET_PX,
  );
  return {
    top: panelTop(trigger, panelHeight, viewport.height),
    left,
    width,
  };
}

function panelTop(
  trigger: { top: number; bottom: number },
  panelHeight: number,
  viewportHeight: number,
): number {
  const belowTop = trigger.bottom + PANEL_GAP_PX;
  const fitsBelow = belowTop + panelHeight <= viewportHeight - VIEWPORT_INSET_PX;
  if (fitsBelow) {
    return belowTop;
  }
  const aboveTop = trigger.top - PANEL_GAP_PX - panelHeight;
  if (aboveTop >= VIEWPORT_INSET_PX) {
    return aboveTop;
  }
  return clamp(
    belowTop,
    VIEWPORT_INSET_PX,
    viewportHeight - panelHeight - VIEWPORT_INSET_PX,
  );
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}
