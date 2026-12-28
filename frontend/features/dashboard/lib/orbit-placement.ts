import {
  ANGLE_SALT,
  CANDIDATE_TRIES,
  MAP_CENTER,
  PLACEMENT_ATTEMPTS,
  RADIUS_SALT,
  RING_BOUNDS,
  RING_PADDING,
  SIZE_SHRINK_FACTOR,
  SIZE_SALT,
  bubbleSizeRange,
} from "./orbit-map-rules.ts";
import { markFitsInRing, marksOverlap } from "./orbit-geometry.ts";
import type { OrbitMark, OrbitRing } from "./orbit-map.ts";
import { unitFromKey } from "./orbit-random.ts";

export type UnplacedMark =
  | Omit<Extract<OrbitMark, { kind: "project" }>, "x" | "y">
  | Omit<Extract<OrbitMark, { kind: "overflow" }>, "x" | "y">
  | Omit<Extract<OrbitMark, { kind: "count" }>, "x" | "y">;

type RingPlacement =
  | { status: "placed"; marks: OrbitMark[] }
  | { status: "blocked" };

type MarkPlacement =
  | { status: "placed"; mark: OrbitMark }
  | { status: "blocked" };

type RingScatter = {
  ring: OrbitRing;
  attempt: number;
  visitSeed: string;
};

export function randomBubbleSize(ring: OrbitRing, key: string): number {
  const range = bubbleSizeRange(ring);
  const sizeSpan = range.maxSize - range.minSize;
  return range.minSize + unitFromKey(key, SIZE_SALT) * sizeSpan;
}

export function placeRing(
  ring: OrbitRing,
  marks: UnplacedMark[],
  visitSeed: string,
): OrbitMark[] {
  if (marks.length === 0) {
    return [];
  }
  if (marks.length === 1 && marks[0]?.kind === "count") {
    return [{ ...marks[0], x: MAP_CENTER, y: MAP_CENTER }];
  }

  let sized = marks;
  for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt += 1) {
    const placement = scatterOnRing({ ring, attempt, visitSeed }, sized);
    if (placement.status === "placed") {
      return placement.marks;
    }
    sized = shrinkMarks(sized);
  }
  return fallbackMarks(ring, sized, visitSeed);
}

function scatterOnRing(
  scatter: RingScatter,
  marks: UnplacedMark[],
): RingPlacement {
  const placed: OrbitMark[] = [];
  for (const mark of marks) {
    const nextMark = placeMark(scatter, mark, placed);
    if (nextMark.status === "blocked") {
      return { status: "blocked" };
    }
    placed.push(nextMark.mark);
  }
  return { status: "placed", marks: placed };
}

function placeMark(
  scatter: RingScatter,
  mark: UnplacedMark,
  placed: OrbitMark[],
): MarkPlacement {
  for (let tryIndex = 0; tryIndex < CANDIDATE_TRIES; tryIndex += 1) {
    const candidate = candidateMark(scatter, mark, tryIndex);
    if (markFitsInRing(candidate) && !overlapsAny(candidate, placed)) {
      return { status: "placed", mark: candidate };
    }
  }
  return { status: "blocked" };
}

function candidateMark(
  scatter: RingScatter,
  mark: UnplacedMark,
  tryIndex: number,
): OrbitMark {
  const point = candidatePoint({
    ring: scatter.ring,
    size: mark.size,
    key: placementKey(scatter.visitSeed, mark.key),
    attempt: scatter.attempt,
    tryIndex,
  });
  return { ...mark, x: point.x, y: point.y };
}

function placementKey(visitSeed: string, key: string): string {
  return `${visitSeed}:${key}`;
}

function candidatePoint({
  ring,
  size,
  key,
  attempt,
  tryIndex,
}: {
  ring: OrbitRing;
  size: number;
  key: string;
  attempt: number;
  tryIndex: number;
}): { x: number; y: number } {
  const bounds = RING_BOUNDS[ring];
  const bubbleRadius = size / 2;
  const minDistance = bounds.inner + RING_PADDING + bubbleRadius;
  const maxDistance = bounds.outer - RING_PADDING - bubbleRadius;
  const saltBase = attempt * CANDIDATE_TRIES + tryIndex;
  const angle = unitFromKey(key, ANGLE_SALT + saltBase) * Math.PI * 2;
  const span = Math.max(0, maxDistance - minDistance);
  const distance = minDistance + unitFromKey(key, RADIUS_SALT + saltBase) * span;
  return {
    x: MAP_CENTER + distance * Math.cos(angle),
    y: MAP_CENTER + distance * Math.sin(angle),
  };
}

function overlapsAny(candidate: OrbitMark, placed: OrbitMark[]): boolean {
  return placed.some((mark) => marksOverlap(candidate, mark));
}

function shrinkMarks(marks: UnplacedMark[]): UnplacedMark[] {
  return marks.map((mark) => ({
    ...mark,
    size: Math.max(
      bubbleSizeRange(mark.ring).minSize,
      mark.size * SIZE_SHRINK_FACTOR,
    ),
  }));
}

function fallbackMarks(
  ring: OrbitRing,
  marks: UnplacedMark[],
  visitSeed: string,
): OrbitMark[] {
  return marks.map((mark, index) => {
    const point = candidatePoint({
      ring,
      size: mark.size,
      key: placementKey(visitSeed, mark.key),
      attempt: PLACEMENT_ATTEMPTS,
      tryIndex: index,
    });
    return { ...mark, x: point.x, y: point.y };
  });
}
