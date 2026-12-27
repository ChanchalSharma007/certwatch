import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  environmentBreakdownRows,
  projectBreakdownRows,
} from "./report-breakdown.ts";
import type { ProjectView } from "../types/certwatch.ts";

const PAYMENTS_PROJECT: ProjectView = {
  id: 4,
  name: "Payments",
  owner_id: 2,
  owner_name: "Alice Platform",
  asset_count: 3,
  overdue_count: 1,
  due_soon_count: 0,
  ok_count: 2,
  action_status: "OVERDUE",
};

const BILLING_PROJECT: ProjectView = {
  id: 7,
  name: "Billing",
  owner_id: 2,
  owner_name: "Alice Platform",
  asset_count: 1,
  overdue_count: 0,
  due_soon_count: 0,
  ok_count: 1,
  action_status: "OK",
};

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
