"""File keys, paths and messages for the mock Azure Key Vault sync."""

from pathlib import Path

SAMPLE_VAULT_FILE_NAME = "certwatch-azure-key-vault-sample.json"
SAMPLE_VAULT_PATH = Path.home() / "Downloads" / SAMPLE_VAULT_FILE_NAME
SAMPLE_VAULT_ENCODING = "utf-8-sig"

AZURE_SYNC_PATH = "/projects/{project_id}/azure-sync"

NO_EXPIRY_DATE = ""
NO_SERVICE_NAME = ""

SYNC_RENEWAL_NOTE = "Renewed by Azure Key Vault sync."

VAULT_FILE_UNREADABLE = "Could not read the sample Key Vault file: {path}"
VAULT_FILE_INVALID = "The sample Key Vault file is invalid: {path}"
VAULT_NAME_MISSING = "Each entry in the sample Key Vault file needs a name."
VAULT_NAME_DUPLICATE = "The sample Key Vault file lists '{name}' more than once."
VAULT_EXPIRY_INVALID = "The expiry date of '{name}' must be YYYY-MM-DD or empty."
VAULT_TYPE_INVALID = (
    "The asset_type tag of '{name}' must be api_token or client_secret."
)
