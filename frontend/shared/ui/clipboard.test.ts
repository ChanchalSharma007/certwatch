import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { writeClipboard } from "./clipboard.ts";

const COPIED_TEXT = "owner-password";
const COPY_COMMAND = "copy";
const CLIPBOARD_DENIED = "Clipboard access denied.";

const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");

function replaceGlobal(name: string, value: unknown): void {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}

function installClipboard(writeText: (text: string) => Promise<void>): void {
  replaceGlobal("navigator", { clipboard: { writeText } });
}

function installFakeDocument(): string[] {
  const steps: string[] = [];
  const field = {
    value: "",
    style: { position: "", left: "" },
    setAttribute: () => undefined,
    select: () => steps.push(field.value),
  };
  replaceGlobal("document", {
    createElement: () => field,
    body: {
      appendChild: () => steps.push("append"),
      removeChild: () => steps.push("remove"),
    },
    execCommand: (command: string) => steps.push(command),
  });
  return steps;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "document");
  if (originalNavigator) {
    Object.defineProperty(globalThis, "navigator", originalNavigator);
  }
});

describe("writeClipboard", () => {
  it("writes the text to the browser clipboard", async () => {
    const written: string[] = [];
    installClipboard(async (text) => {
      written.push(text);
    });

    await writeClipboard(COPIED_TEXT);

    assert.deepEqual(written, [COPIED_TEXT]);
  });

  it("copies through a temporary field when the clipboard is unavailable", async () => {
    installClipboard(() => Promise.reject(new Error(CLIPBOARD_DENIED)));
    const steps = installFakeDocument();

    await writeClipboard(COPIED_TEXT);

    assert.deepEqual(steps, ["append", COPIED_TEXT, COPY_COMMAND, "remove"]);
  });
});
