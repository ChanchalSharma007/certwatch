import {
  TOKEN_EXPIRES_AT_KEY,
  TOKEN_STORAGE_KEY,
} from "@/lib/auth-keys";

export type StoredLogin = {
  token: string;
  expiresAt: string;
};

const EMPTY_LOGIN: StoredLogin = {
  token: "",
  expiresAt: "",
};

export function storeLogin(token: string, expiresAt: string): void {
  const storage = browserStorage();
  if (storage === undefined) {
    return;
  }
  storage.setItem(TOKEN_STORAGE_KEY, token);
  storage.setItem(TOKEN_EXPIRES_AT_KEY, expiresAt);
}

export function clearStoredLogin(): void {
  const storage = browserStorage();
  if (storage === undefined) {
    return;
  }
  storage.removeItem(TOKEN_STORAGE_KEY);
  storage.removeItem(TOKEN_EXPIRES_AT_KEY);
}

export function dropExpiredLogin(): void {
  const stored = readStoredLogin();
  if (stored.token !== "" && hasExpired(stored.expiresAt)) {
    clearStoredLogin();
  }
}

export function readLiveToken(): string {
  const stored = readStoredLogin();
  if (stored.token === "" || hasExpired(stored.expiresAt)) {
    return "";
  }
  return stored.token;
}

export function readStoredLogin(): StoredLogin {
  const storage = browserStorage();
  if (storage === undefined) {
    return EMPTY_LOGIN;
  }
  const token = storage.getItem(TOKEN_STORAGE_KEY) ?? "";
  const expiresAt = storage.getItem(TOKEN_EXPIRES_AT_KEY) ?? "";
  if (token === "" || expiresAt === "") {
    return EMPTY_LOGIN;
  }
  return { token, expiresAt };
}

function hasExpired(expiresAt: string): boolean {
  const expiryTime = Date.parse(expiresAt);
  if (Number.isNaN(expiryTime)) {
    return true;
  }
  return Date.now() >= expiryTime;
}

function browserStorage(): Storage | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.localStorage;
}
