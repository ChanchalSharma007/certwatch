"""Metadata read from the mock Key Vault and the sync outcome."""

from dataclasses import dataclass
from enum import Enum
from typing import Protocol


@dataclass(frozen=True)
class VaultItem:
    name: str
    asset_type: str
    expiry_date: str
    service_name: str


@dataclass(frozen=True)
class VaultListing:
    expiring_items: tuple[VaultItem, ...]
    ignored_count: int


class VaultReader(Protocol):
    def list_items(self) -> VaultListing: ...


class SyncOutcome(Enum):
    ADDED = "added"
    RENEWED = "renewed"
    UPDATED = "updated"
    UNCHANGED = "unchanged"


@dataclass(frozen=True)
class SyncSummary:
    added: int
    renewed: int
    updated: int
    unchanged: int
    ignored: int
