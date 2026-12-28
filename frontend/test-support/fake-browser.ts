import { mock } from "node:test";
import { PROJECTS_HREF } from "../shared/domain/project-filters.ts";

export const FAKE_NOW = "2026-12-28T12:00:00.000Z";
export const BEFORE_FAKE_NOW = "2026-12-28T11:00:00.000Z";
export const AFTER_FAKE_NOW = "2026-12-28T13:00:00.000Z";

export type FakeBrowser = {
  stored: Map<string, string>;
  location: { pathname: string; assign: (path: string) => void };
  visitedPaths: string[];
};

export function installFakeBrowser(): FakeBrowser {
  const stored = new Map<string, string>();
  const visitedPaths: string[] = [];
  const location = {
    pathname: PROJECTS_HREF,
    assign: (path: string) => {
      visitedPaths.push(path);
    },
  };
  mock.timers.enable({ apis: ["Date"], now: Date.parse(FAKE_NOW) });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: fakeStorage(stored), location },
  });
  return { stored, location, visitedPaths };
}

export function removeFakeBrowser(): void {
  Reflect.deleteProperty(globalThis, "window");
  mock.timers.reset();
}

function fakeStorage(stored: Map<string, string>) {
  return {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => {
      stored.set(key, value);
    },
    removeItem: (key: string) => {
      stored.delete(key);
    },
  };
}
