import { unitFromKey } from "./orbit-random.ts";

export const ORBIT_BUBBLE_SLOT_CLASS = "orbit-bubble-slot";
export const ORBIT_BUBBLE_FLOAT_CLASS = "orbit-bubble-float";

export const FLOAT_DELAY_MAX_SECONDS = 4;
export const FLOAT_DURATION_MIN_SECONDS = 5;
export const FLOAT_DURATION_MAX_SECONDS = 6.5;

const FLOAT_DELAY_SALT = 61;
const FLOAT_DURATION_SALT = 73;
const FLOAT_DURATION_SPAN_SECONDS =
  FLOAT_DURATION_MAX_SECONDS - FLOAT_DURATION_MIN_SECONDS;
const MOTION_DIGITS = 2;

export function bubbleFloatStyle(key: string): {
  animationDelay: string;
  animationDuration: string;
} {
  const delaySeconds =
    unitFromKey(key, FLOAT_DELAY_SALT) * FLOAT_DELAY_MAX_SECONDS;
  const durationSeconds =
    FLOAT_DURATION_MIN_SECONDS +
    unitFromKey(key, FLOAT_DURATION_SALT) * FLOAT_DURATION_SPAN_SECONDS;
  return {
    animationDelay: `-${delaySeconds.toFixed(MOTION_DIGITS)}s`,
    animationDuration: `${durationSeconds.toFixed(MOTION_DIGITS)}s`,
  };
}
