import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  EMPTY_ASSET_FILTERS,
  filterAssets,
  hasAppliedAssetFilters,
} from "./asset-filters.ts";
import type { AssetView } from "../../../shared/types/certwatch.ts";

const SAMPLE_ASSETS: AssetView[] = [
  sampleAsset({
    id: 1,
    name: "api.company.com TLS",
    serviceName: "edge-gateway",
    ownerName: "Alice Platform",
    environment: "prod",
    expiryStatus: "DUE_SOON",
  }),
  sampleAsset({
    id: 2,
    name: "GitHub token",
    serviceName: "ci-cd",
    ownerName: "Bob Security",
    environment: "prod",
    expiryStatus: "OVERDUE",
  }),
];

describe("filterAssets", () => {
  it("matches name, service, or owner without calling a search endpoint", () => {
    const byOwner = filterAssets(SAMPLE_ASSETS, {
      ...EMPTY_ASSET_FILTERS,
      query: "alice",
    });
    assert.equal(byOwner.length, 1);
    assert.equal(byOwner[0]?.name, "api.company.com TLS");
  });

  it("filters by expiry status on the loaded list", () => {
    const overdue = filterAssets(SAMPLE_ASSETS, {
      ...EMPTY_ASSET_FILTERS,
      expiryStatus: "OVERDUE",
    });
    assert.equal(overdue.length, 1);
    assert.equal(overdue[0]?.name, "GitHub token");
  });
});

describe("hasAppliedAssetFilters", () => {
  it("treats the empty filter set as neutral", () => {
    assert.equal(hasAppliedAssetFilters(EMPTY_ASSET_FILTERS), false);
  });

  it("ignores whitespace-only search text", () => {
    assert.equal(
      hasAppliedAssetFilters({ ...EMPTY_ASSET_FILTERS, query: "   " }),
      false,
    );
  });

  it("reports an applied status filter", () => {
    assert.equal(
      hasAppliedAssetFilters({ ...EMPTY_ASSET_FILTERS, expiryStatus: "OVERDUE" }),
      true,
    );
  });
});

function sampleAsset({
  id,
  name,
  serviceName,
  ownerName,
  environment,
  expiryStatus,
}: {
  id: number;
  name: string;
  serviceName: string;
  ownerName: string;
  environment: AssetView["environment"];
  expiryStatus: AssetView["expiry_status"];
}): AssetView {
  return {
    id,
    name,
    asset_type: "certificate",
    environment,
    expiry_date: "2026-12-26",
    owner_id: id,
    owner_name: ownerName,
    project_id: 1,
    project_name: "Payments",
    service_name: serviceName,
    notes: "",
    status: "active",
    expiry_status: expiryStatus,
    days_until_expiry: expiryStatus === "OVERDUE" ? -3 : 12,
  };
}
