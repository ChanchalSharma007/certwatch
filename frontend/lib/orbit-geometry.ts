import {
  BUBBLE_GAP,
  FIT_TOLERANCE,
  MAP_CENTER,
  RING_BOUNDS,
  RING_PADDING,
} from "./orbit-map-rules.ts";
import type { OrbitMark } from "./orbit-map.ts";

export function marksOverlap(left: OrbitMark, right: OrbitMark): boolean {
  const deltaX = left.x - right.x;
  const deltaY = left.y - right.y;
  const minDistance = (left.size + right.size) / 2 + BUBBLE_GAP;
  return deltaX * deltaX + deltaY * deltaY < minDistance * minDistance;
}

export function markFitsInRing(mark: OrbitMark): boolean {
  if (mark.kind === "count") {
    return mark.size <= RING_BOUNDS.expired.outer * 2;
  }
  const bounds = RING_BOUNDS[mark.ring];
  const distance = Math.hypot(mark.x - MAP_CENTER, mark.y - MAP_CENTER);
  const bubbleRadius = mark.size / 2;
  return (
    distance + bubbleRadius <= bounds.outer - RING_PADDING + FIT_TOLERANCE &&
    distance - bubbleRadius >= bounds.inner + RING_PADDING - FIT_TOLERANCE
  );
}
