import type { ApiErrorBody } from "@/shared/types/certwatch";
import { ROUTES } from "../config/routes.ts";
import { ApiError, NO_HTTP_STATUS } from "./api-error.ts";
import { API_RESPONSE_INVALID, API_UNREACHABLE } from "./api-messages.ts";
import {
  AUTH_LOGIN_PATH,
  API_PROXY_PREFIX,
  HEALTH_PATH,
} from "./api-paths.ts";
import {
  AUTHORIZATION_HEADER,
  BEARER_PREFIX,
  UNAUTHORIZED_STATUS,
} from "./auth-keys.ts";
import { clearStoredLogin, dropExpiredLogin, readLiveToken } from "./auth-storage.ts";

const JSON_CONTENT_TYPE = "application/json";
const PUBLIC_PATHS = new Set([HEALTH_PATH, AUTH_LOGIN_PATH]);
// Concurrent GETs for the same path share one request instead of calling the API twice.
const pendingGets = new Map<string, Promise<unknown>>();

export async function apiGet(path: string): Promise<unknown> {
  const pending = pendingGets.get(path);
  if (pending !== undefined) {
    return pending;
  }
  const request = sendJson(path, { method: "GET" }).finally(() => {
    pendingGets.delete(path);
  });
  pendingGets.set(path, request);
  return request;
}

export async function apiPost(path: string, body?: unknown): Promise<unknown> {
  return sendJson(path, writeInit("POST", body));
}

export async function apiPut(path: string, body: unknown): Promise<unknown> {
  return sendJson(path, writeInit("PUT", body));
}

export async function apiDelete(path: string): Promise<void> {
  await sendJson(path, { method: "DELETE" });
}

async function sendJson(path: string, init: RequestInit): Promise<unknown> {
  const response = await fetchFromApi(path, init);
  const payload = await readPayload(response);
  if (!response.ok) {
    redirectIfSessionExpired(path, response.status);
    throw new ApiError(detailFromPayload(payload), response.status);
  }
  return payload;
}

async function fetchFromApi(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_PROXY_PREFIX}${path}`, {
      ...init,
      headers: requestHeaders(path, init.headers),
      cache: "no-store",
    });
  } catch (cause: unknown) {
    throw new ApiError(API_UNREACHABLE, NO_HTTP_STATUS, cause);
  }
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") {
    return {};
  }
  try {
    return JSON.parse(text) as unknown;
  } catch (cause: unknown) {
    throw new ApiError(API_RESPONSE_INVALID, response.status, cause);
  }
}

function writeInit(method: "POST" | "PUT", body?: unknown): RequestInit {
  if (body === undefined) {
    return { method };
  }
  return {
    method,
    headers: { "Content-Type": JSON_CONTENT_TYPE },
    body: JSON.stringify(body),
  };
}

function requestHeaders(path: string, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  if (PUBLIC_PATHS.has(path)) {
    return headers;
  }
  dropExpiredLogin();
  const token = readLiveToken();
  if (token !== "") {
    headers.set(AUTHORIZATION_HEADER, `${BEARER_PREFIX}${token}`);
  }
  return headers;
}

function redirectIfSessionExpired(path: string, status: number): void {
  if (status !== UNAUTHORIZED_STATUS || PUBLIC_PATHS.has(path)) {
    return;
  }
  clearStoredLogin();
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname === ROUTES.login) {
    return;
  }
  window.location.assign(ROUTES.login);
}

function detailFromPayload(payload: unknown): string {
  if (isErrorBody(payload)) {
    return payload.detail;
  }
  return API_RESPONSE_INVALID;
}

function isErrorBody(payload: unknown): payload is ApiErrorBody {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "detail" in payload &&
    typeof payload.detail === "string"
  );
}
