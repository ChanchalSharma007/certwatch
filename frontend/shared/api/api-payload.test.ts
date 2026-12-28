import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isApiError } from "./api-error.ts";
import { parseAsset, parseHealth } from "./api-payload.ts";

const SAMPLE_ASSET = {
  id: 1,
  name: "api.company.com TLS",
  asset_type: "certificate",
  environment: "prod",
  expiry_date: "2026-12-26",
  owner_id: 2,
  owner_name: "Alice Platform",
  project_id: 4,
  project_name: "Payments",
  service_name: "edge-gateway",
  notes: "",
  status: "active",
  expiry_status: "OK",
  days_until_expiry: 12,
};

describe("parseHealth", () => {
  it("reads the health status", () => {
    assert.deepEqual(parseHealth({ status: "ok" }), { status: "ok" });
  });
});

describe("parseAsset", () => {
  it("reads a complete asset payload", () => {
    assert.equal(parseAsset(SAMPLE_ASSET).name, SAMPLE_ASSET.name);
  });

  it("rejects a payload that is missing the asset name", () => {
    assert.throws(() => parseAsset({ id: 1 }), isApiError);
  });
});
