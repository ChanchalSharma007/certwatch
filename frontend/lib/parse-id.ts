import { MissingIdError } from "./missing-id.ts";

const POSITIVE_ID_PATTERN = /^\d+$/;

export function parsePositiveId(rawId: string): number {
  if (!POSITIVE_ID_PATTERN.test(rawId)) {
    throw new MissingIdError(rawId);
  }
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new MissingIdError(rawId);
  }
  return parsed;
}
