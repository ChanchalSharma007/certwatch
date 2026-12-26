import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  filterProjectsByStatus,
  projectAssetsHref,
  projectsHref,
  readProjectFilter,
} from "./project-filters.ts";
import type { ProjectView } from "../types/certwatch.ts";

const SAMPLE_PROJECTS: ProjectView[] = [
  sampleProject({ id: 1, name: "Payments", actionStatus: "OVERDUE" }),
  sampleProject({ id: 2, name: "Portal", actionStatus: "DUE_SOON" }),
  sampleProject({ id: 3, name: "Docs", actionStatus: "OK" }),
];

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

describe("filterProjectsByStatus", () => {
  it("returns every project when the status filter is all", () => {
    assert.deepEqual(filterProjectsByStatus(SAMPLE_PROJECTS, "all"), SAMPLE_PROJECTS);
  });

  it("keeps only overdue projects", () => {
    const overdue = filterProjectsByStatus(SAMPLE_PROJECTS, "OVERDUE");
    assert.equal(overdue.length, 1);
    assert.equal(overdue[0]?.name, "Payments");
  });

  it("keeps only due-soon projects", () => {
    const dueSoon = filterProjectsByStatus(SAMPLE_PROJECTS, "DUE_SOON");
    assert.equal(dueSoon.length, 1);
    assert.equal(dueSoon[0]?.name, "Portal");
  });

  it("keeps only safe projects", () => {
    const safe = filterProjectsByStatus(SAMPLE_PROJECTS, "OK");
    assert.equal(safe.length, 1);
    assert.equal(safe[0]?.name, "Docs");
  });
});

describe("projectsHref", () => {
  it("opens the unfiltered projects list", () => {
    assert.equal(projectsHref(), "/projects");
  });

  it("adds the selected status to the projects URL", () => {
    assert.equal(projectsHref("OVERDUE"), "/projects?status=OVERDUE");
  });
});

describe("projectAssetsHref", () => {
  it("opens one project's assets", () => {
    assert.equal(projectAssetsHref(4), "/assets?project=4");
  });

  it("carries the selected status into the project asset list", () => {
    assert.equal(projectAssetsHref(4, "DUE_SOON"), "/assets?project=4&status=DUE_SOON");
  });
});

function sampleProject({
  id,
  name,
  actionStatus,
}: {
  id: number;
  name: string;
  actionStatus: ProjectView["action_status"];
}): ProjectView {
  return {
    id,
    name,
    owner_id: 1,
    owner_name: "Alice Platform",
    asset_count: 2,
    overdue_count: actionStatus === "OVERDUE" ? 1 : 0,
    due_soon_count: actionStatus === "DUE_SOON" ? 1 : 0,
    ok_count: actionStatus === "OK" ? 2 : 1,
    action_status: actionStatus,
  };
}
