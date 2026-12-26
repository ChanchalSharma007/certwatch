import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildOrbitMarks, markFitsInRing, marksOverlap } from "./orbit-map.ts";
import {
  BUBBLE_SIZE_MIN,
  INNER_RING_COUNT_ONLY_LIMIT,
  INNER_RING_FULL_LIMIT,
  INNER_RING_OVERFLOW_VISIBLE,
  MAP_CENTER,
  OUTER_RING_FULL_LIMIT,
  OUTER_RING_OVERFLOW_VISIBLE,
} from "./orbit-map-rules.ts";
import type { ProjectView } from "../types/certwatch.ts";

const DISTANCE_DIGITS = 4;
const SIZE_SPREAD = 0.012;
const VISIT_SEED = "visit-a";
const OTHER_VISIT_SEED = "visit-b";

describe("buildOrbitMarks", () => {
  it("shows every expired bubble when the inner ring has six or fewer", () => {
    const marks = orbitMarks(expiredProjects(INNER_RING_FULL_LIMIT), [], []);
    assert.equal(projectMarks(marks, "expired").length, INNER_RING_FULL_LIMIT);
    assert.equal(overflowCount(marks, "expired"), 0);
  });

  it("keeps the five most overdue bubbles and a plus overflow from seven expired", () => {
    const expired = expiredProjects(7);
    const marks = orbitMarks(expired, [], []);
    const visible = projectMarks(marks, "expired");
    assert.equal(visible.length, INNER_RING_OVERFLOW_VISIBLE);
    assert.equal(overflowCount(marks, "expired"), 2);
    assert.deepEqual(
      visible.map((mark) => mark.project.overdue_count),
      [7, 6, 5, 4, 3],
    );
  });

  it("shows only the expired count from fifty items", () => {
    const marks = orbitMarks(expiredProjects(INNER_RING_COUNT_ONLY_LIMIT), [], []);
    const expiredMarks = marks.filter((mark) => mark.ring === "expired");
    assert.equal(expiredMarks.length, 1);
    assert.equal(expiredMarks[0]?.kind, "count");
    if (expiredMarks[0]?.kind === "count") {
      assert.equal(expiredMarks[0].count, INNER_RING_COUNT_ONLY_LIMIT);
    }
  });

  it("shows up to ten due-soon bubbles before switching to overflow", () => {
    const full = orbitMarks([], dueSoonProjects(OUTER_RING_FULL_LIMIT), []);
    assert.equal(projectMarks(full, "dueSoon").length, OUTER_RING_FULL_LIMIT);
    assert.equal(overflowCount(full, "dueSoon"), 0);

    const overflowed = orbitMarks(
      [],
      dueSoonProjects(OUTER_RING_FULL_LIMIT + 3),
      [],
    );
    assert.equal(projectMarks(overflowed, "dueSoon").length, OUTER_RING_OVERFLOW_VISIBLE);
    assert.equal(overflowCount(overflowed, "dueSoon"), 4);
  });

  it("gives due-soon bubbles different sizes", () => {
    const marks = projectMarks(orbitMarks([], dueSoonProjects(4), []), "dueSoon");
    const sizes = marks.map((mark) => mark.size);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) > SIZE_SPREAD);
  });

  it("keeps every bubble at least as large as the current minimum", () => {
    const marks = orbitMarks(
      expiredProjects(6),
      dueSoonProjects(10),
      safeProjects(10),
    );
    for (const mark of marks) {
      if (mark.kind === "count") {
        continue;
      }
      assert.ok(mark.size >= BUBBLE_SIZE_MIN[mark.ring]);
    }
  });

  it("keeps the same layout for the same projects on the same visit", () => {
    const expired = expiredProjects(3);
    const dueSoon = dueSoonProjects(4);
    const safe = safeProjects(2);
    assert.deepEqual(
      orbitMarks(expired, dueSoon, safe),
      orbitMarks(expired, dueSoon, safe),
    );
  });

  it("moves bubbles to new places on a new visit", () => {
    const expired = expiredProjects(3);
    const dueSoon = dueSoonProjects(4);
    const safe = safeProjects(2);
    const first = orbitMarks(expired, dueSoon, safe, VISIT_SEED);
    const second = orbitMarks(expired, dueSoon, safe, OTHER_VISIT_SEED);
    assert.notDeepEqual(bubblePlaces(first), bubblePlaces(second));
  });

  it("keeps bubble sizes when the visit changes", () => {
    const expired = expiredProjects(3);
    const dueSoon = dueSoonProjects(4);
    const safe = safeProjects(2);
    const first = orbitMarks(expired, dueSoon, safe, VISIT_SEED);
    const second = orbitMarks(expired, dueSoon, safe, OTHER_VISIT_SEED);
    assert.deepEqual(
      first.map((mark) => mark.size),
      second.map((mark) => mark.size),
    );
  });

  it("places due-soon bubbles away from one shared ring path", () => {
    const marks = projectMarks(orbitMarks([], dueSoonProjects(4), []), "dueSoon");
    const distances = marks.map((mark) =>
      Math.hypot(mark.x - MAP_CENTER, mark.y - MAP_CENTER),
    );
    const uniqueDistances = new Set(
      distances.map((distance) => distance.toFixed(DISTANCE_DIGITS)),
    );
    assert.ok(uniqueDistances.size > 1);
  });

  it("keeps every bubble inside its own ring", () => {
    const marks = orbitMarks(
      expiredProjects(6),
      dueSoonProjects(10),
      safeProjects(10),
    );
    for (const mark of marks) {
      assert.equal(markFitsInRing(mark), true);
    }
  });

  it("places bubbles so none overlap", () => {
    for (const visitSeed of [VISIT_SEED, OTHER_VISIT_SEED]) {
      const marks = orbitMarks(
        expiredProjects(6),
        dueSoonProjects(10),
        safeProjects(10),
        visitSeed,
      );
      for (let left = 0; left < marks.length; left += 1) {
        for (let right = left + 1; right < marks.length; right += 1) {
          const first = marks[left];
          const second = marks[right];
          assert.ok(first !== undefined && second !== undefined);
          assert.equal(marksOverlap(first, second), false);
        }
      }
    }
  });
});

function orbitMarks(
  expired: ProjectView[],
  dueSoon: ProjectView[],
  safe: ProjectView[],
  visitSeed = VISIT_SEED,
) {
  return buildOrbitMarks({ expired, dueSoon, safe, visitSeed });
}

function bubblePlaces(marks: ReturnType<typeof buildOrbitMarks>): string[] {
  return marks.map((mark) => `${mark.x},${mark.y}`);
}

function projectMarks(
  marks: ReturnType<typeof buildOrbitMarks>,
  ring: "expired" | "dueSoon" | "safe",
) {
  return marks.filter(
    (mark): mark is Extract<(typeof marks)[number], { kind: "project" }> =>
      mark.kind === "project" && mark.ring === ring,
  );
}

function overflowCount(
  marks: ReturnType<typeof buildOrbitMarks>,
  ring: "expired" | "dueSoon" | "safe",
): number {
  const overflow = marks.find(
    (mark) => mark.kind === "overflow" && mark.ring === ring,
  );
  return overflow?.kind === "overflow" ? overflow.overflowCount : 0;
}

function expiredProjects(count: number): ProjectView[] {
  return Array.from({ length: count }, (_, index) =>
    sampleProject(index + 1, "OVERDUE", count - index, 0),
  );
}

function dueSoonProjects(count: number): ProjectView[] {
  return Array.from({ length: count }, (_, index) =>
    sampleProject(100 + index, "DUE_SOON", 0, index + 1),
  );
}

function safeProjects(count: number): ProjectView[] {
  return Array.from({ length: count }, (_, index) =>
    sampleProject(200 + index, "OK", 0, 0),
  );
}

function sampleProject(
  id: number,
  actionStatus: ProjectView["action_status"],
  overdueCount: number,
  dueSoonCount: number,
): ProjectView {
  return {
    id,
    name: `project-${id}`,
    owner_id: 1,
    owner_name: "Cara Payments",
    asset_count: overdueCount + dueSoonCount,
    overdue_count: overdueCount,
    due_soon_count: dueSoonCount,
    ok_count: actionStatus === "OK" ? 1 : 0,
    action_status: actionStatus,
  };
}
