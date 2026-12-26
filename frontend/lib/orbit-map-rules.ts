export const INNER_RING_FULL_LIMIT = 6;
export const INNER_RING_OVERFLOW_VISIBLE = 5;
export const INNER_RING_COUNT_ONLY_LIMIT = 50;
export const OUTER_RING_FULL_LIMIT = 10;
export const OUTER_RING_OVERFLOW_VISIBLE = 9;

export const MAP_CENTER = 0.5;
export const BUBBLE_GAP = 0.012;
export const RING_PADDING = 0.01;
export const PLACEMENT_ATTEMPTS = 8;
export const CANDIDATE_TRIES = 48;
export const SIZE_SHRINK_FACTOR = 0.92;
export const SIZE_SALT = 17;
export const ANGLE_SALT = 31;
export const RADIUS_SALT = 47;
export const FIT_TOLERANCE = 0.0001;

export const RING_BOUNDS = {
  expired: { inner: 0.048, outer: 0.178 },
  dueSoon: { inner: 0.178, outer: 0.338 },
  safe: { inner: 0.338, outer: 0.478 },
} as const;

export const BUBBLE_SIZE_MIN = {
  expired: 0.047,
  dueSoon: 0.046,
  safe: 0.046,
} as const;

export const BUBBLE_SIZE_MAX = {
  expired: 0.078,
  dueSoon: 0.086,
  safe: 0.08,
} as const;

export const COUNT_ONLY_SIZE = 0.12;

export function maxBubbleSize(ring: keyof typeof RING_BOUNDS): number {
  const bounds = RING_BOUNDS[ring];
  return bounds.outer - bounds.inner - RING_PADDING * 2;
}

export function bubbleSizeRange(ring: keyof typeof RING_BOUNDS): {
  minSize: number;
  maxSize: number;
} {
  return {
    minSize: BUBBLE_SIZE_MIN[ring],
    maxSize: Math.min(BUBBLE_SIZE_MAX[ring], maxBubbleSize(ring)),
  };
}
