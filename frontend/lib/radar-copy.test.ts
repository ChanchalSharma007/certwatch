import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_SAFE,
  NO_PROJECTS,
  START_THERE,
  VIEW_ALL_PREFIX,
  VIEW_ALL_PROJECTS,
  radarHeadline,
  viewAllProjectsLabel,
} from "./radar-copy.ts";

describe("radarHeadline", () => {
  it("asks the operator to start with projects that need action", () => {
    assert.equal(
      radarHeadline(3, 11),
      `3 projects need action. ${START_THERE}`,
    );
  });

  it("uses the singular form for one project that needs action", () => {
    assert.equal(
      radarHeadline(1, 4),
      `1 project needs action. ${START_THERE}`,
    );
  });

  it("reports an all-clear inventory", () => {
    assert.equal(radarHeadline(0, 3), ALL_SAFE);
  });

  it("reports when there are no projects yet", () => {
    assert.equal(radarHeadline(0, 0), NO_PROJECTS);
  });
});

describe("viewAllProjectsLabel", () => {
  it("includes the live project total", () => {
    assert.equal(
      viewAllProjectsLabel(11),
      `${VIEW_ALL_PREFIX} 11 ${VIEW_ALL_PROJECTS}`,
    );
  });
});
