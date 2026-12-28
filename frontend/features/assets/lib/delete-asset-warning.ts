import {
  DELETED_FOR_GOOD,
  ONE_RENEWAL_DELETED,
  RENEWALS_DELETED_PREFIX,
  RENEWALS_DELETED_SUFFIX,
} from "../delete-asset-messages.ts";

const SINGLE_RENEWAL = 1;

export function deleteAssetWarning(assetName: string, renewalCount: number): string {
  const assetWarning = `${assetName} ${DELETED_FOR_GOOD}`;
  if (renewalCount === 0) {
    return assetWarning;
  }
  return `${assetWarning} ${renewalWarning(renewalCount)}`;
}

function renewalWarning(renewalCount: number): string {
  if (renewalCount === SINGLE_RENEWAL) {
    return ONE_RENEWAL_DELETED;
  }
  return `${RENEWALS_DELETED_PREFIX} ${renewalCount} ${RENEWALS_DELETED_SUFFIX}`;
}
