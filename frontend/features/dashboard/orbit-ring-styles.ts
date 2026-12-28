export const FULL_MAP_SIZE_PERCENT = 100;
export const SAFE_RING_SIZE_PERCENT = FULL_MAP_SIZE_PERCENT;
export const DUE_SOON_RING_SIZE_PERCENT = 72;
export const EXPIRED_RING_SIZE_PERCENT = 42;

export const SAFE_RING_FILL = "#E6F2EC";
export const DUE_SOON_RING_FILL = "#FCEBDD";
export const EXPIRED_RING_FILL = "#F9DAE1";

export const RING_RADIUS = "50%";
export const RING_BORDER = "2px solid #FFFFFF";
export const RING_BOX_SIZING = "border-box";
export const RING_SHADOW =
  "0 18px 40px rgba(106, 90, 140, 0.15), inset 0 2px 12px #FFFFFF";

export const RING_LABEL_SAFE_COLOR = "#2F6B55";
export const RING_LABEL_DUE_SOON_COLOR = "#8C5220";
export const RING_LABEL_EXPIRED_COLOR = "#A8385A";

export const RING_LABEL_PILL_FILL = "#FFFFFF";
export const RING_LABEL_PILL_RADIUS = "99px";
export const RING_LABEL_PILL_PADDING = "6px 14px";
export const RING_LABEL_PILL_SHADOW = "0 8px 18px rgba(106, 90, 140, 0.12)";
export const RING_LABEL_TOP_INSET_PX = 12;
export const OPEN_PROJECT_BUTTON_CLASS =
  "mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-danger text-sm font-medium text-white hover:bg-[#8f2f4d]";

export function discInsetPercent(sizePercent: number): number {
  return (FULL_MAP_SIZE_PERCENT - sizePercent) / 2;
}
