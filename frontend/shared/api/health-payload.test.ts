import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseHealth } from "./health-payload.ts";

describe("parseHealth", () => {
  it("reads the health status", () => {
    assert.deepEqual(parseHealth({ status: "ok" }), { status: "ok" });
  });
});
