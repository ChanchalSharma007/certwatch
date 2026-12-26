import type { ProjectView } from "../types/certwatch.ts";
import type { ExpiryTone } from "./expiry-tone.ts";
import {
  COUNT_ONLY_SIZE,
  INNER_RING_COUNT_ONLY_LIMIT,
  INNER_RING_FULL_LIMIT,
  INNER_RING_OVERFLOW_VISIBLE,
  OUTER_RING_FULL_LIMIT,
  OUTER_RING_OVERFLOW_VISIBLE,
  RING_BOUNDS,
  RING_PADDING,
  maxBubbleSize,
} from "./orbit-map-rules.ts";
import { markFitsInRing, marksOverlap } from "./orbit-geometry.ts";
import {
  placeRing,
  randomBubbleSize,
  type UnplacedMark,
} from "./orbit-placement.ts";

export type OrbitRing = ExpiryTone;

export type OrbitProjectBubble = {
  kind: "project";
  key: string;
  ring: OrbitRing;
  project: ProjectView;
  size: number;
  x: number;
  y: number;
};

export type OrbitOverflowBubble = {
  kind: "overflow";
  key: string;
  ring: OrbitRing;
  overflowCount: number;
  size: number;
  x: number;
  y: number;
};

export type OrbitCountMark = {
  kind: "count";
  key: string;
  ring: "expired";
  count: number;
  size: number;
  x: number;
  y: number;
};

export type OrbitMark = OrbitProjectBubble | OrbitOverflowBubble | OrbitCountMark;

export type OrbitMarkRequest = {
  expired: ProjectView[];
  dueSoon: ProjectView[];
  safe: ProjectView[];
  visitSeed: string;
};

export function buildOrbitMarks({
  expired,
  dueSoon,
  safe,
  visitSeed,
}: OrbitMarkRequest): OrbitMark[] {
  return [
    ...placeRing("expired", expiredMarks(expired), visitSeed),
    ...placeRing("dueSoon", dueSoonMarks(dueSoon), visitSeed),
    ...placeRing("safe", safeMarks(safe), visitSeed),
  ];
}

export { markFitsInRing, marksOverlap };

function expiredMarks(projects: ProjectView[]): UnplacedMark[] {
  const sorted = [...projects].sort(byMostOverdue);
  if (sorted.length >= INNER_RING_COUNT_ONLY_LIMIT) {
    return [
      {
        kind: "count",
        key: "expired-count",
        ring: "expired",
        count: sorted.length,
        size: Math.min(
          COUNT_ONLY_SIZE,
          RING_BOUNDS.expired.outer * 2 - RING_PADDING * 2,
        ),
      },
    ];
  }
  const visible = visibleExpiredProjects(sorted);
  return [
    ...visible.map((project) => projectMark("expired", project)),
    ...overflowMark("expired", sorted.length - visible.length),
  ];
}

function dueSoonMarks(projects: ProjectView[]): UnplacedMark[] {
  return outerMarks("dueSoon", [...projects].sort(byMostDueSoon));
}

function safeMarks(projects: ProjectView[]): UnplacedMark[] {
  return outerMarks("safe", [...projects].sort(byName));
}

function outerMarks(
  ring: Exclude<OrbitRing, "expired">,
  sorted: ProjectView[],
): UnplacedMark[] {
  const visible =
    sorted.length > OUTER_RING_FULL_LIMIT
      ? sorted.slice(0, OUTER_RING_OVERFLOW_VISIBLE)
      : sorted;
  return [
    ...visible.map((project) => projectMark(ring, project)),
    ...overflowMark(ring, sorted.length - visible.length),
  ];
}

function visibleExpiredProjects(sorted: ProjectView[]): ProjectView[] {
  if (sorted.length > INNER_RING_FULL_LIMIT) {
    return sorted.slice(0, INNER_RING_OVERFLOW_VISIBLE);
  }
  return sorted;
}

function overflowMark(ring: OrbitRing, overflowCount: number): UnplacedMark[] {
  if (overflowCount <= 0) {
    return [];
  }
  const key = `${ring}-overflow`;
  return [
    {
      kind: "overflow",
      key,
      ring,
      overflowCount,
      size: Math.min(randomBubbleSize(ring, key), maxBubbleSize(ring)),
    },
  ];
}

function projectMark(ring: OrbitRing, project: ProjectView): UnplacedMark {
  const key = `${ring}-${project.id}`;
  return {
    kind: "project",
    key,
    ring,
    project,
    size: Math.min(randomBubbleSize(ring, key), maxBubbleSize(ring)),
  };
}

function byMostOverdue(left: ProjectView, right: ProjectView): number {
  return right.overdue_count - left.overdue_count;
}

function byMostDueSoon(left: ProjectView, right: ProjectView): number {
  return right.due_soon_count - left.due_soon_count;
}

function byName(left: ProjectView, right: ProjectView): number {
  return left.name.localeCompare(right.name);
}
