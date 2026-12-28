"""Read Key Vault metadata from the local sample file."""

from pathlib import Path

from pydantic import BaseModel, Field, ValidationError

from certwatch.domain.asset_errors import AssetValidationError
from certwatch.domain.asset_values import (
    ASSET_TYPE_API_TOKEN,
    ASSET_TYPE_CERTIFICATE,
    ASSET_TYPE_CLIENT_SECRET,
)
from certwatch.future_scope.azure_sync_mock.vault_errors import SampleVaultError
from certwatch.future_scope.azure_sync_mock.vault_messages import (
    NO_EXPIRY_DATE,
    NO_SERVICE_NAME,
    SAMPLE_VAULT_ENCODING,
    VAULT_EXPIRY_INVALID,
    VAULT_FILE_INVALID,
    VAULT_FILE_UNREADABLE,
    VAULT_NAME_DUPLICATE,
    VAULT_NAME_MISSING,
    VAULT_TYPE_INVALID,
)
from certwatch.future_scope.azure_sync_mock.vault_models import VaultItem, VaultListing
from certwatch.services.expiry_date import require_expiry_date

SECRET_ASSET_TYPES = (ASSET_TYPE_API_TOKEN, ASSET_TYPE_CLIENT_SECRET)


class _VaultTags(BaseModel):
    asset_type: str = ASSET_TYPE_CLIENT_SECRET
    service_name: str = NO_SERVICE_NAME


# Secret values are deliberately left out, so they are never loaded into CertWatch.
class _VaultEntry(BaseModel):
    name: str
    expiry_date: str | None = None
    tags: _VaultTags = Field(default_factory=_VaultTags)


class _VaultFile(BaseModel):
    secrets: list[_VaultEntry] = Field(default_factory=list)
    certificates: list[_VaultEntry] = Field(default_factory=list)


class SampleVaultFile:
    def __init__(self, path: Path) -> None:
        self._path = path

    def list_items(self) -> VaultListing:
        entries = _vault_items(self._read_file())
        _require_unique_names(entries)
        expiring_items = tuple(
            entry for entry in entries if entry.expiry_date != NO_EXPIRY_DATE
        )
        return VaultListing(
            expiring_items=expiring_items,
            ignored_count=len(entries) - len(expiring_items),
        )

    def _read_file(self) -> _VaultFile:
        try:
            return _VaultFile.model_validate_json(self._read_text())
        except ValidationError as error:
            raise SampleVaultError(
                VAULT_FILE_INVALID.format(path=self._path)
            ) from error

    def _read_text(self) -> str:
        try:
            return self._path.read_text(encoding=SAMPLE_VAULT_ENCODING)
        except (OSError, UnicodeDecodeError) as error:
            raise SampleVaultError(
                VAULT_FILE_UNREADABLE.format(path=self._path)
            ) from error


def _vault_items(vault_file: _VaultFile) -> list[VaultItem]:
    secrets = [_secret_item(entry) for entry in vault_file.secrets]
    certificates = [
        _vault_item(entry, ASSET_TYPE_CERTIFICATE) for entry in vault_file.certificates
    ]
    return [*secrets, *certificates]


def _secret_item(entry: _VaultEntry) -> VaultItem:
    asset_type = entry.tags.asset_type.strip()
    if asset_type not in SECRET_ASSET_TYPES:
        raise SampleVaultError(VAULT_TYPE_INVALID.format(name=entry.name))
    return _vault_item(entry, asset_type)


def _vault_item(entry: _VaultEntry, asset_type: str) -> VaultItem:
    name = entry.name.strip()
    if name == "":
        raise SampleVaultError(VAULT_NAME_MISSING)
    return VaultItem(
        name=name,
        asset_type=asset_type,
        expiry_date=_expiry_date(entry),
        service_name=entry.tags.service_name.strip(),
    )


def _expiry_date(entry: _VaultEntry) -> str:
    raw_date = (entry.expiry_date or NO_EXPIRY_DATE).strip()
    if raw_date == NO_EXPIRY_DATE:
        return NO_EXPIRY_DATE
    try:
        return require_expiry_date(raw_date)
    except AssetValidationError as error:
        raise SampleVaultError(VAULT_EXPIRY_INVALID.format(name=entry.name)) from error


def _require_unique_names(entries: list[VaultItem]) -> None:
    seen_names: set[str] = set()
    for entry in entries:
        if entry.name in seen_names:
            raise SampleVaultError(VAULT_NAME_DUPLICATE.format(name=entry.name))
        seen_names.add(entry.name)
