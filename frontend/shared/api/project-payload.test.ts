import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sampleProject } from "../../test-support/project-samples.ts";
import { parseProject, parseProjectSummary, parseProjects } from "./project-payload.ts";

const SAMPLE_VIEW = sampleProject({ overdue_count: 1, action_status: "OVERDUE" });

const SAMPLE_PROJECT = {
  id: SAMPLE_VIEW.id,
  name: SAMPLE_VIEW.name,
  owner_id: SAMPLE_VIEW.owner_id,
};

const SAMPLE_SUMMARY = {
  total_projects: 1,
  projects_needing_action: 1,
  overdue_project_count: 1,
  due_soon_project_count: 0,
  ok_project_count: 0,
  projects: [SAMPLE_VIEW],
};

describe("parseProjects", () => {
  it("reads every project view in the list", () => {
    assert.deepEqual(parseProjects([SAMPLE_VIEW]), [SAMPLE_VIEW]);
  });
});

describe("parseProject", () => {
  it("reads a created project", () => {
    assert.deepEqual(parseProject(SAMPLE_PROJECT), SAMPLE_PROJECT);
  });
});

describe("parseProjectSummary", () => {
  it("reads the summary with its projects", () => {
    assert.deepEqual(parseProjectSummary(SAMPLE_SUMMARY), SAMPLE_SUMMARY);
  });
});
