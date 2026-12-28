import type { HealthResponse } from "../types/certwatch.ts";
import { asRecord, readString } from "./payload-readers.ts";

export function parseHealth(payload: unknown): HealthResponse {
  const body = asRecord(payload);
  return { status: readString(body, "status") };
}
