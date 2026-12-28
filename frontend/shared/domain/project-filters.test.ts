import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sampleProject } from "../../test-support/project-samples.ts";
import { ROUTES } from "../config/routes.ts";
import {
  filterProjectsByStatus,
  parseExpiryStatus,
  projectAssetsHref,
  projectsHref,
  readProjectFilter,
} from "./project-filters.ts";
import type { ProjectView } from "../types/certwatch.ts";

const SAMPLE_PROJECTS: ProjectView[] = [
  sampleProject({ id: 1, name: "Payments", action_status: "OVERDUE", overdue_count: 1 }),
  sampleProject({ id: 2, name: "Portal", action_status: "DUE_SOON", due_soon_count: 1 }),
  sampleProject({ id: 3, name: "Docs", action_status: "OK", ok_count: 1 }),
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

describe("parseExpiryStatus", () => {
  it("reads a known expiry status", () => {
    assert.equal(parseExpiryStatus("OVERDUE"), "OVERDUE");
  });

  it("treats a missing or unknown status as every status", () => {
    assert.equal(parseExpiryStatus(undefined), "all");
    assert.equal(parseExpiryStatus("nope"), "all");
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
    assert.equal(projectsHref(), ROUTES.projects);
  });

  it("adds the selected status to the projects URL", () => {
    assert.equal(projectsHref("OVERDUE"), `${ROUTES.projects}?status=OVERDUE`);
  });
});

describe("projectAssetsHref", () => {
  it("opens one project's assets with no status query", () => {
    assert.equal(projectAssetsHref(4), `${ROUTES.assets}?project=4`);
  });
});
