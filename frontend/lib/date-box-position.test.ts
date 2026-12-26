import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dateBoxPanelPosition } from "./date-box-position.ts";

const VIEWPORT = { width: 1200, height: 800 };
const PANEL_HEIGHT = 320;

describe("dateBoxPanelPosition", () => {
  it("places the calendar under the field when there is room", () => {
    const position = dateBoxPanelPosition(
      { top: 120, bottom: 160, left: 80, width: 280 },
      PANEL_HEIGHT,
      VIEWPORT,
    );

    assert.equal(position.top, 168);
    assert.equal(position.left, 80);
    assert.equal(position.width, 280);
  });

  it("places the calendar above the field when the space below is too small", () => {
    const position = dateBoxPanelPosition(
      { top: 500, bottom: 540, left: 80, width: 280 },
      PANEL_HEIGHT,
      VIEWPORT,
    );

    assert.equal(position.top, 172);
  });
});
