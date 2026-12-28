import { ASSET_TYPE_LABELS } from "../../shared/domain/labels.ts";
import { ENVIRONMENTS, type Environment } from "../../shared/types/certwatch.ts";

export const SYNC_NOW = "Sync now";
export const HOW_AZURE_SYNC_WORKS = "How Azure sync works";

export const AZURE_SYNC_TITLE = "Azure Key Vault sync";
export const AZURE_SYNC_SUBTITLE =
  "How CertWatch will bring certificate and token expiry dates in from Azure Key Vault.";
export const PLANNED_FEATURE = "Planned feature";
export const BACK_TO_PROJECT_ASSETS = "Back to project";
export const BACK_TO_PROJECT_LIST = "Back to projects";
export const PROJECT_ASSETS_CRUMB = "Project assets";
export const AZURE_SYNC_CRUMB_LABEL = "Azure sync";

export const KEY_VAULT_READER_ROLE = "Key Vault Reader";

export const SETUP_TITLE = "One-time setup";
export const SETUP_STEPS: readonly string[] = [
  `Each project has a separate Azure Key Vault for each environment (${ENVIRONMENTS.join(", ")}).`,
  "An admin saves the vault address for each project and environment once.",
];
export const SETUP_ROLE_BEFORE = "The Azure team gives CertWatch's single app identity the ";
export const SETUP_ROLE_AFTER = " role on those vaults.";

export type VaultMapping = {
  projectName: string;
  environment: Environment;
  vaultName: string;
};

const PAYMENTS_PROJECT = "Payments";
const BILLING_PROJECT = "Billing";

export const EXAMPLE_MAPPING_TITLE = "Example mapping";
export const MAPPING_SOURCE_LABEL = "Project / environment";
export const MAPPING_VAULT_LABEL = "Key Vault";
export const EXAMPLE_VAULT_MAPPINGS: readonly VaultMapping[] = [
  { projectName: PAYMENTS_PROJECT, environment: "dev", vaultName: "payments-dev-kv" },
  { projectName: PAYMENTS_PROJECT, environment: "prod", vaultName: "payments-prod-kv" },
  { projectName: BILLING_PROJECT, environment: "prod", vaultName: "billing-prod-kv" },
];

export type SyncStepKind =
  | "start"
  | "environment"
  | "findVault"
  | "listItems"
  | "readExpiry"
  | "updateAssets"
  | "summary";

export type SyncStep = {
  kind: SyncStepKind;
  title: string;
  detail: string;
  example?: string;
};

export const FLOW_TITLE = "Sync flow";
export const SYNC_STEPS: readonly SyncStep[] = [
  { kind: "start", title: "Start sync", detail: `Open a project and click ${SYNC_NOW}.` },
  { kind: "environment", title: "Pick environment", detail: "Choose an environment." },
  {
    kind: "findVault",
    title: "Find the vault",
    detail: "The button shows a loader while CertWatch finds that environment's vault.",
  },
  {
    kind: "listItems",
    title: "List items",
    detail:
      "CertWatch signs in to Azure and lists the certificates and secrets in that vault.",
  },
  {
    kind: "readExpiry",
    title: "Read expiry dates",
    detail: "Azure returns only names and expiry dates.",
  },
  {
    kind: "updateAssets",
    title: "Update assets",
    detail: "CertWatch updates the project's assets.",
  },
  {
    kind: "summary",
    title: "See the summary",
    detail: "A summary appears, for example:",
    example: "2 added, 1 renewed, 4 unchanged",
  },
];

export type ItemOutcomeKind = "added" | "renewed" | "corrected" | "unchanged" | "ignored";

export type ItemOutcome = {
  kind: ItemOutcomeKind;
  item: string;
  result: string;
};

export const OUTCOMES_TITLE = "What happens to each item";
export const ITEM_OUTCOMES: readonly ItemOutcome[] = [
  { kind: "added", item: "New item with an expiry date", result: "Added to the project" },
  {
    kind: "renewed",
    item: "Existing item with a later expiry date",
    result: "Expiry updated and a renewal recorded",
  },
  {
    kind: "corrected",
    item: "Existing item with an earlier expiry date",
    result: "Expiry updated to match Azure",
  },
  {
    kind: "unchanged",
    item: "Existing item with the same expiry date",
    result: "Unchanged, no duplicates",
  },
  {
    kind: "ignored",
    item: "Item with no expiry date",
    result: "Ignored, because it is treated as never expiring",
  },
];
export const OUTCOME_NOTE_TITLE = "Good to know";
export const OUTCOME_NOTE = `A renewal made in Azure reaches CertWatch on the next ${SYNC_NOW}, and the renewal date is the day sync ran. Existing service names and notes are kept.`;

export type AssetDetailSource = {
  detail: string;
  source: string;
};

export const SOURCES_TITLE = "Where the asset details come from";
export const ASSET_DETAIL_SOURCES: readonly AssetDetailSource[] = [
  { detail: "Name and expiry date", source: "Azure Key Vault" },
  { detail: "Project", source: "The open project" },
  { detail: "Environment", source: "The chosen environment" },
  { detail: "Owner", source: "The project's owner" },
  {
    detail: "Type",
    source: `${ASSET_TYPE_LABELS.certificate} for certificates; secrets use a tag for ${ASSET_TYPE_LABELS.api_token} or ${ASSET_TYPE_LABELS.client_secret}`,
  },
  { detail: "Service name", source: "A tag, or the project name by default" },
];

export const SECURITY_TITLE = "Security";
export const SECURITY_POINTS: readonly string[] = [
  "CertWatch only lists metadata. It never reads token values or private keys.",
  `The ${KEY_VAULT_READER_ROLE} role lets Azure block any request for a secret value.`,
  "CertWatch stores no secret values from the vault.",
  "If sync fails, existing assets stay unchanged.",
];
