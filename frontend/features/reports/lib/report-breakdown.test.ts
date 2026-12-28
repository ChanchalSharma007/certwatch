import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sampleProject } from "../../../test-support/project-samples.ts";
import {
  environmentBreakdownRows,
  projectBreakdownRows,
} from "./report-breakdown.ts";

const PAYMENTS_PROJECT = sampleProject({
  id: 4,
  name: "Payments",
  overdue_count: 1,
  ok_count: 2,
  action_status: "OVERDUE",
});

const BILLING_PROJECT = sampleProject({ id: 7, name: "Billing", ok_count: 1 });

describe("environmentBreakdownRows", () => {
  it("orders production ahead of development", () => {
    const rows = environmentBreakdownRows([
      { label: "dev", count: 2 },
      { label: "prod", count: 5 },
    ]);

    assert.deepEqual(
      rows.map((row) => row.label),
      ["Prod", "Dev"],
    );
  });
});

describe("projectBreakdownRows", () => {
  it("orders projects by name and counts their assets", () => {
    const rows = projectBreakdownRows([PAYMENTS_PROJECT, BILLING_PROJECT]);

    assert.deepEqual(rows, [
      { key: "7", label: "Billing", count: 1 },
      { key: "4", label: "Payments", count: 3 },
    ]);
  });
});
