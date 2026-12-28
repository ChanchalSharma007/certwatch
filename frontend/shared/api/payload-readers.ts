import { ApiError, NO_HTTP_STATUS } from "./api-error.ts";
import { API_RESPONSE_INVALID } from "./api-messages.ts";
import { isOneOf } from "../domain/is-one-of.ts";
import { EXPIRY_STATUSES, type ExpiryStatus } from "../types/certwatch.ts";

export function asRecord(payload: unknown): Record<string, unknown> {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw invalidPayload();
  }
  return payload as Record<string, unknown>;
}

export function readArray(payload: unknown): unknown[] {
  if (!Array.isArray(payload)) {
    throw invalidPayload();
  }
  return payload;
}

export function readString(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== "string") {
    throw invalidPayload();
  }
  return value;
}

export function readNumber(body: Record<string, unknown>, key: string): number {
  const value = body[key];
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw invalidPayload();
  }
  return value;
}

export function readNullableNumber(
  body: Record<string, unknown>,
  key: string,
): number | null {
  const value = body[key];
  if (value === null) {
    return null;
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw invalidPayload();
  }
  return value;
}

export function readExpiryStatus(value: unknown): ExpiryStatus {
  if (isOneOf(EXPIRY_STATUSES, value)) {
    return value;
  }
  throw invalidPayload();
}

export function invalidPayload(): ApiError {
  return new ApiError(API_RESPONSE_INVALID, NO_HTTP_STATUS);
}
