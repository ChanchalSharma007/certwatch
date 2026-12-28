import { isOneOf } from "../domain/is-one-of.ts";
import { ACCOUNT_ROLES, type Account, type LoginResult } from "../types/certwatch.ts";
import {
  asRecord,
  invalidPayload,
  readNullableNumber,
  readNumber,
  readString,
} from "./payload-readers.ts";

export function parseLoginResult(payload: unknown): LoginResult {
  const body = asRecord(payload);
  return {
    token: readString(body, "token"),
    token_type: readString(body, "token_type"),
    expires_at: readString(body, "expires_at"),
    account: parseAccount(body.account),
  };
}

export function parseAccount(payload: unknown): Account {
  const body = asRecord(payload);
  return {
    id: readNumber(body, "id"),
    email: readString(body, "email"),
    role: readRole(body.role),
    owner_id: readNullableNumber(body, "owner_id"),
    display_name: readString(body, "display_name"),
  };
}

export function parseLogout(payload: unknown): { status: string } {
  const body = asRecord(payload);
  return { status: readString(body, "status") };
}

function readRole(value: unknown): Account["role"] {
  if (isOneOf(ACCOUNT_ROLES, value)) {
    return value;
  }
  throw invalidPayload();
}
