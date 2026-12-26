import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nextFixProject, nextUrgentProjects } from "./radar-selection.ts";
import type { ProjectView } from "../types/certwatch.ts";

describe("nextFixProject", () => {
  it("features the project with the most overdue items", () => {
    const featured = nextFixProject(
      [
        sampleProject({ id: 1, actionStatus: "OVERDUE", overdueCount: 1, dueSoonCount: 0 }),
        sampleProject({ id: 2, actionStatus: "OVERDUE", overdueCount: 4, dueSoonCount: 0 }),
      ],
      [sampleProject({ id: 3, actionStatus: "DUE_SOON", overdueCount: 0, dueSoonCount: 2 })],
    );
    assert.equal(featured.kind, "expired");
    if (featured.kind === "expired") {
      assert.equal(featured.project.id, 2);
    }
  });

  it("falls back to the project with the most due-soon items", () => {
    const featured = nextFixProject(
      [],
      [
        sampleProject({ id: 4, actionStatus: "DUE_SOON", overdueCount: 0, dueSoonCount: 1 }),
        sampleProject({ id: 5, actionStatus: "DUE_SOON", overdueCount: 0, dueSoonCount: 3 }),
      ],
    );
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
      [
        sampleProject({ id: 1, actionStatus: "OVERDUE", overdueCount: 2, dueSoonCount: 0 }),
        sampleProject({ id: 2, actionStatus: "OVERDUE", overdueCount: 4, dueSoonCount: 0 }),
        sampleProject({ id: 3, actionStatus: "OVERDUE", overdueCount: 1, dueSoonCount: 0 }),
      ],
      [
        sampleProject({ id: 4, actionStatus: "DUE_SOON", overdueCount: 0, dueSoonCount: 1 }),
        sampleProject({ id: 5, actionStatus: "DUE_SOON", overdueCount: 0, dueSoonCount: 3 }),
      ],
      2,
    );
    assert.deepEqual(
      urgent.map((project) => project.id),
      [1, 3, 5, 4],
    );
  });
});

function sampleProject({
  id,
  actionStatus,
  overdueCount,
  dueSoonCount,
}: {
  id: number;
  actionStatus: ProjectView["action_status"];
  overdueCount: number;
  dueSoonCount: number;
}): ProjectView {
  return {
    id,
    name: `project-${id}`,
    owner_id: 1,
    owner_name: "Cara Payments",
    asset_count: overdueCount + dueSoonCount,
    overdue_count: overdueCount,
    due_soon_count: dueSoonCount,
    ok_count: 0,
    action_status: actionStatus,
  };
}
