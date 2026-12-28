import type { Owner } from "../types/certwatch.ts";
import {
  asRecord,
  invalidPayload,
  readArray,
  readNumber,
  readString,
} from "./payload-readers.ts";

export function parseOwners(payload: unknown): Owner[] {
  return readArray(payload).map(parseOwner);
}

export function parseOwner(payload: unknown): Owner {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    name: readString(body, "name"),
    email: readString(body, "email"),
    password: readOptionalPassword(body.password),
  };
}

function readOptionalPassword(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw invalidPayload();
  }
  return value;
}
