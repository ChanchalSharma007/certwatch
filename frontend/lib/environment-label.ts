import { ENVIRONMENT_LABELS } from "@/lib/labels";
import { ENVIRONMENTS, type Environment } from "@/types/certwatch";

const ENVIRONMENT_DISPLAY_ORDER = ["prod", "qa", "dev"] as const;

export function displayGroupLabel(label: string): string {
  if (isEnvironment(label)) {
    return ENVIRONMENT_LABELS[label];
  }
  return label;
}

export function sortEnvironmentCounts<T extends { label: string }>(rows: T[]): T[] {
  return [...rows].sort(
    (left, right) => environmentRank(left.label) - environmentRank(right.label),
  );
}

function environmentRank(label: string): number {
  const index = ENVIRONMENT_DISPLAY_ORDER.indexOf(
    label as (typeof ENVIRONMENT_DISPLAY_ORDER)[number],
  );
  return index === -1 ? ENVIRONMENT_DISPLAY_ORDER.length : index;
}

function isEnvironment(label: string): label is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(label);
}
