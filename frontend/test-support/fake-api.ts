import { mock } from "node:test";

const OK_STATUS = 200;

export type SentRequest = {
  url: string;
  method: string;
  headers: Headers;
  body: unknown;
};

export function answerWith(body: unknown, status = OK_STATUS): SentRequest[] {
  return answerWithText(JSON.stringify(body), status);
}

export function answerWithText(text: string, status = OK_STATUS): SentRequest[] {
  const sent: SentRequest[] = [];
  mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    sent.push({
      url,
      method: init.method ?? "",
      headers: new Headers(init.headers),
      body: init.body,
    });
    return new Response(text, { status });
  });
  return sent;
}

export function failToConnect(): void {
  mock.method(globalThis, "fetch", async () => {
    throw new TypeError("fetch failed");
  });
}

export function restoreFetch(): void {
  mock.restoreAll();
}
