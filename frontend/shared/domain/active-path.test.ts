import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isActivePath } from "./active-path.ts";

describe("isActivePath", () => {
  it("marks Projects active on the projects list", () => {
    assert.equal(isActivePath("/projects", "/projects"), true);
  });

  it("marks Projects active while viewing one project's assets", () => {
    assert.equal(isActivePath("/assets", "/projects"), true);
  });

  it("marks Projects active on asset detail", () => {
    assert.equal(isActivePath("/assets/12", "/projects"), true);
  });

  it("leaves Projects inactive on Radar", () => {
    assert.equal(isActivePath("/", "/projects"), false);
  });
});
