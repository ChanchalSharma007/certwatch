import type { ExpiryStatus } from "../types/certwatch.ts";

export type ExpiryTone = "expired" | "dueSoon" | "safe";

export const EXPIRY_TONE_TEXT: Record<ExpiryTone, string> = {
  expired: "text-danger",
  dueSoon: "text-amber",
  safe: "text-ok",
};

export const EXPIRY_TONE_FILL: Record<ExpiryTone, string> = {
  expired: "bg-expired-fill",
  dueSoon: "bg-due-fill",
  safe: "bg-safe-fill",
};

export function expiryTone(status: ExpiryStatus): ExpiryTone {
  if (status === "OVERDUE") {
    return "expired";
  }
  if (status === "DUE_SOON") {
    return "dueSoon";
  }
  return "safe";
}
