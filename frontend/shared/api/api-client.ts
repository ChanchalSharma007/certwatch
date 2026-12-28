import type { ApiErrorBody } from "@/shared/types/certwatch";
import { ROUTES } from "../config/routes.ts";
import { ApiError } from "./api-error.ts";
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
const pendingGets = new Map<string, Promise<unknown>>();

export async function apiGet<T>(path: string): Promise<T> {
  const pending = pendingGets.get(path);
  if (pending !== undefined) {
    return pending as Promise<T>;
  }
  const request = sendJson<T>(path, { method: "GET" }).finally(() => {
    pendingGets.delete(path);
  });
  pendingGets.set(path, request);
  return request;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return sendJson<T>(path, writeInit("POST", body));
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  return sendJson<T>(path, writeInit("PUT", body));
}

async function sendJson<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetchFromApi(path, init);
  const payload = await readPayload(response);
  if (!response.ok) {
    redirectIfSessionExpired(path, response.status);
    throw new ApiError(detailFromPayload(payload), response.status);
  }
  return payload as T;
}

async function fetchFromApi(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_PROXY_PREFIX}${path}`, {
      ...init,
      headers: requestHeaders(path, init.headers),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(API_UNREACHABLE, 0);
  }
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") {
    return {};
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(API_RESPONSE_INVALID, response.status);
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
