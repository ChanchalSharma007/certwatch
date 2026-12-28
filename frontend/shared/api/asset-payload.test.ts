import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isApiError } from "./api-error.ts";
import {
  parseAsset,
  parseAssetSummary,
  parseAssets,
  parseRenewals,
} from "./asset-payload.ts";

const UNKNOWN_VALUE = "unknown";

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

const SAMPLE_RENEWAL = {
  id: 3,
  asset_id: SAMPLE_ASSET.id,
  old_expiry_date: "2026-12-26",
  new_expiry_date: "2027-12-26",
  renewed_on: "2026-12-20",
  renewed_at: "2026-12-20T10:00:00Z",
  note: "",
};

const SAMPLE_SUMMARY = {
  total_assets: 1,
  overdue_count: 0,
  due_soon_count: 0,
  ok_count: 1,
  counts_by_environment: [{ label: SAMPLE_ASSET.environment, count: 1 }],
};

describe("parseAsset", () => {
  it("reads a complete asset payload", () => {
    assert.equal(parseAsset(SAMPLE_ASSET).name, SAMPLE_ASSET.name);
  });

  it("rejects a payload that is missing the asset name", () => {
    assert.throws(() => parseAsset({ id: 1 }), isApiError);
  });

  it("rejects an unknown asset type", () => {
    const payload = { ...SAMPLE_ASSET, asset_type: UNKNOWN_VALUE };

    assert.throws(() => parseAsset(payload), isApiError);
  });

  it("rejects an unknown environment", () => {
    const payload = { ...SAMPLE_ASSET, environment: UNKNOWN_VALUE };

    assert.throws(() => parseAsset(payload), isApiError);
  });
});

describe("parseAssets", () => {
  it("reads every asset in the list", () => {
    assert.deepEqual(parseAssets([SAMPLE_ASSET]), [SAMPLE_ASSET]);
  });
});

describe("parseRenewals", () => {
  it("reads every renewal in the list", () => {
    assert.deepEqual(parseRenewals([SAMPLE_RENEWAL]), [SAMPLE_RENEWAL]);
  });
});

describe("parseAssetSummary", () => {
  it("reads the summary with its environment counts", () => {
    assert.deepEqual(parseAssetSummary(SAMPLE_SUMMARY), SAMPLE_SUMMARY);
  });
});
