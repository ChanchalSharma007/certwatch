import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { displayGroupLabel, sortEnvironmentCounts } from "./environment-label.ts";
import { ENVIRONMENT_LABELS } from "../../../shared/domain/labels.ts";

const UNKNOWN_GROUP = "staging";

describe("displayGroupLabel", () => {
  it("shows the display name of a known environment", () => {
    assert.equal(displayGroupLabel("qa"), ENVIRONMENT_LABELS.qa);
  });

  it("keeps an unknown group label as it is", () => {
    assert.equal(displayGroupLabel(UNKNOWN_GROUP), UNKNOWN_GROUP);
  });
});

describe("sortEnvironmentCounts", () => {
  it("orders production, QA and development, with unknown groups last", () => {
    const rows = [UNKNOWN_GROUP, "dev", "qa", "prod"].map((label) => ({ label }));

    const sorted = sortEnvironmentCounts(rows);

    assert.deepEqual(
      sorted.map((row) => row.label),
      ["prod", "qa", "dev", UNKNOWN_GROUP],
    );
  });

  it("leaves the given rows in their original order", () => {
    const rows = [{ label: "dev" }, { label: "prod" }];

    sortEnvironmentCounts(rows);

    assert.deepEqual(
      rows.map((row) => row.label),
      ["dev", "prod"],
    );
  });
});
