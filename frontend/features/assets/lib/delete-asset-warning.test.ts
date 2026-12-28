import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DELETED_FOR_GOOD,
  ONE_RENEWAL_DELETED,
  RENEWALS_DELETED_PREFIX,
  RENEWALS_DELETED_SUFFIX,
} from "../delete-asset-messages.ts";
import { deleteAssetWarning } from "./delete-asset-warning.ts";

const ASSET_NAME = "api.internal TLS";
const ASSET_WARNING = `${ASSET_NAME} ${DELETED_FOR_GOOD}`;

describe("deleteAssetWarning", () => {
  it("only names the asset when it has no renewals", () => {
    assert.equal(deleteAssetWarning(ASSET_NAME, 0), ASSET_WARNING);
  });

  it("mentions a single renewal record in the singular", () => {
    assert.equal(
      deleteAssetWarning(ASSET_NAME, 1),
      `${ASSET_WARNING} ${ONE_RENEWAL_DELETED}`,
    );
  });

  it("counts several renewal records", () => {
    assert.equal(
      deleteAssetWarning(ASSET_NAME, 3),
      `${ASSET_WARNING} ${RENEWALS_DELETED_PREFIX} 3 ${RENEWALS_DELETED_SUFFIX}`,
    );
  });
});
