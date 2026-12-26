import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FLOAT_DELAY_MAX_SECONDS,
  FLOAT_DURATION_MAX_SECONDS,
  FLOAT_DURATION_MIN_SECONDS,
  bubbleFloatStyle,
} from "./orbit-bubble-motion.ts";

const SAMPLE_KEY = "dueSoon-101";
const OTHER_KEY = "safe-201";

describe("bubbleFloatStyle", () => {
  it("keeps the same float timing for the same bubble", () => {
    assert.deepEqual(bubbleFloatStyle(SAMPLE_KEY), bubbleFloatStyle(SAMPLE_KEY));
  });

  it("starts each bubble at a different point in the float", () => {
    assert.notEqual(
      bubbleFloatStyle(SAMPLE_KEY).animationDelay,
      bubbleFloatStyle(OTHER_KEY).animationDelay,
    );
  });

  it("keeps delay and duration inside the slight-float range", () => {
    const style = bubbleFloatStyle(SAMPLE_KEY);
    const delaySeconds = Math.abs(Number.parseFloat(style.animationDelay));
    const durationSeconds = Number.parseFloat(style.animationDuration);
    assert.ok(style.animationDelay.startsWith("-"));
    assert.ok(delaySeconds >= 0);
    assert.ok(delaySeconds <= FLOAT_DELAY_MAX_SECONDS);
    assert.ok(durationSeconds >= FLOAT_DURATION_MIN_SECONDS);
    assert.ok(durationSeconds <= FLOAT_DURATION_MAX_SECONDS);
  });
});
