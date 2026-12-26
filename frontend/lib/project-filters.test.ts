import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readProjectFilter } from "./project-filters.ts";

describe("readProjectFilter", () => {
  it("treats a missing project query as every project", () => {
    assert.deepEqual(readProjectFilter(undefined), { kind: "all" });
  });

  it("reads a project id from the query", () => {
    assert.deepEqual(readProjectFilter("8"), { kind: "one", projectId: 8 });
  });

  it("treats an invalid project query as every project", () => {
    assert.deepEqual(readProjectFilter("nope"), { kind: "all" });
  });
});
