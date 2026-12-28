import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sampleProject } from "../../../test-support/project-samples.ts";
import { nextFixProject, nextUrgentProjects } from "./radar-selection.ts";
import type { ProjectView } from "../../../shared/types/certwatch.ts";

describe("nextFixProject", () => {
  it("features the project with the most overdue items", () => {
    const featured = nextFixProject(
      [overdueProject(1, 1), overdueProject(2, 4)],
      [dueSoonProject(3, 2)],
    );
    assert.equal(featured.kind, "expired");
    if (featured.kind === "expired") {
      assert.equal(featured.project.id, 2);
    }
  });

  it("falls back to the project with the most due-soon items", () => {
    const featured = nextFixProject([], [dueSoonProject(4, 1), dueSoonProject(5, 3)]);
    assert.equal(featured.kind, "dueSoon");
    if (featured.kind === "dueSoon") {
      assert.equal(featured.project.id, 5);
    }
  });

  it("reports a clear inventory when nothing is urgent", () => {
    assert.equal(nextFixProject([], []).kind, "clear");
  });
});

describe("nextUrgentProjects", () => {
  it("lists remaining overdue projects, then due-soon projects", () => {
    const urgent = nextUrgentProjects(
      [overdueProject(1, 2), overdueProject(2, 4), overdueProject(3, 1)],
      [dueSoonProject(4, 1), dueSoonProject(5, 3)],
      2,
    );
    assert.deepEqual(
      urgent.map((project) => project.id),
      [1, 3, 5, 4],
    );
  });
});

function overdueProject(id: number, overdueCount: number): ProjectView {
  return sampleProject({ id, action_status: "OVERDUE", overdue_count: overdueCount });
}

function dueSoonProject(id: number, dueSoonCount: number): ProjectView {
  return sampleProject({ id, action_status: "DUE_SOON", due_soon_count: dueSoonCount });
}
