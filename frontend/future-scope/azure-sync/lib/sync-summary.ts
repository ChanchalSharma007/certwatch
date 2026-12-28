import { asRecord, readNumber } from "../../../shared/api/payload-readers.ts";
import {
  SUMMARY_ADDED,
  SUMMARY_IGNORED,
  SUMMARY_RENEWED,
  SUMMARY_SEPARATOR,
  SUMMARY_UNCHANGED,
  SUMMARY_UPDATED,
} from "../sync-mock-messages.ts";

export type SyncSummary = {
  added: number;
  renewed: number;
  updated: number;
  unchanged: number;
  ignored: number;
};

export function parseSyncSummary(payload: unknown): SyncSummary {
  const body = asRecord(payload);
  return {
    added: readNumber(body, "added"),
    renewed: readNumber(body, "renewed"),
    updated: readNumber(body, "updated"),
    unchanged: readNumber(body, "unchanged"),
    ignored: readNumber(body, "ignored"),
  };
}

export function syncSummaryText(summary: SyncSummary): string {
  const counts = [
    `${summary.added} ${SUMMARY_ADDED}`,
    `${summary.renewed} ${SUMMARY_RENEWED}`,
    `${summary.unchanged} ${SUMMARY_UNCHANGED}`,
    ...optionalCount(summary.updated, SUMMARY_UPDATED),
    ...optionalCount(summary.ignored, SUMMARY_IGNORED),
  ];
  return counts.join(SUMMARY_SEPARATOR);
}

function optionalCount(count: number, label: string): string[] {
  return count > 0 ? [`${count} ${label}`] : [];
}
