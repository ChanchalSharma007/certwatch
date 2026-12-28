"""Apply mock Key Vault metadata to one project's assets."""

from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass
from datetime import date
from threading import Lock
from typing import Protocol

from certwatch.domain.account import Account
from certwatch.domain.asset import Asset, AssetUpdate, AssetView, NewAsset
from certwatch.domain.project import Project
from certwatch.domain.renewal import RenewalRequest
from certwatch.future_scope.azure_sync_mock.vault_messages import (
    NO_SERVICE_NAME,
    SYNC_RENEWAL_NOTE,
)
from certwatch.future_scope.azure_sync_mock.vault_models import (
    SyncOutcome,
    SyncSummary,
    VaultItem,
    VaultReader,
)


class VisibleProjects(Protocol):
    def require_visible_project(self, account: Account, project_id: int) -> Project: ...


class SyncedAssets(Protocol):
    def add_asset(self, new_asset: NewAsset) -> Asset: ...

    def list_assets_for_project(self, project_id: int) -> list[AssetView]: ...

    def update_asset(self, asset_id: int, asset_update: AssetUpdate) -> Asset: ...


class SyncedRenewals(Protocol):
    def renew_asset(self, request: RenewalRequest) -> Asset: ...


@dataclass(frozen=True)
class AzureSyncDependencies:
    vault: VaultReader
    projects: VisibleProjects
    assets: SyncedAssets
    renewals: SyncedRenewals
    pick_environment: Callable[[], str]


class AzureSyncService:
    def __init__(self, dependencies: AzureSyncDependencies) -> None:
        self._vault = dependencies.vault
        self._projects = dependencies.projects
        self._assets = dependencies.assets
        self._renewals = dependencies.renewals
        self._pick_environment = dependencies.pick_environment
        # Serialising syncs stops a double click from adding the same items twice.
        self._sync_lock = Lock()

    def sync_project(self, account: Account, project_id: int) -> SyncSummary:
        project = self._projects.require_visible_project(account, project_id)
        listing = self._vault.list_items()
        with self._sync_lock:
            outcomes = self._apply_items(project, listing.expiring_items)
        return _summary(outcomes, listing.ignored_count)

    def _apply_items(
        self, project: Project, items: tuple[VaultItem, ...]
    ) -> Counter[SyncOutcome]:
        existing_assets = {
            asset.name: asset
            for asset in self._assets.list_assets_for_project(project.id)
        }
        return Counter(
            self._apply_item(project, item, existing_assets) for item in items
        )

    def _apply_item(
        self, project: Project, item: VaultItem, existing_assets: dict[str, AssetView]
    ) -> SyncOutcome:
        if item.name not in existing_assets:
            self._add_asset(project, item)
            return SyncOutcome.ADDED
        return self._update_existing(existing_assets[item.name], item)

    def _add_asset(self, project: Project, item: VaultItem) -> None:
        service_name = item.service_name
        if service_name == NO_SERVICE_NAME:
            service_name = project.name
        self._assets.add_asset(
            NewAsset(
                name=item.name,
                asset_type=item.asset_type,
                environment=self._pick_environment(),
                expiry_date=item.expiry_date,
                owner_id=project.owner_id,
                project_id=project.id,
                service_name=service_name,
            )
        )

    def _update_existing(self, asset: AssetView, item: VaultItem) -> SyncOutcome:
        vault_expiry = date.fromisoformat(item.expiry_date)
        current_expiry = date.fromisoformat(asset.expiry_date)
        if vault_expiry == current_expiry:
            return SyncOutcome.UNCHANGED
        if vault_expiry > current_expiry:
            self._renew(asset, item)
            return SyncOutcome.RENEWED
        self._correct_expiry(asset, item)
        return SyncOutcome.UPDATED

    def _renew(self, asset: AssetView, item: VaultItem) -> None:
        self._renewals.renew_asset(
            RenewalRequest(
                asset_id=asset.id,
                new_expiry_date=item.expiry_date,
                note=SYNC_RENEWAL_NOTE,
            )
        )

    def _correct_expiry(self, asset: AssetView, item: VaultItem) -> None:
        self._assets.update_asset(
            asset.id,
            AssetUpdate(
                name=asset.name,
                asset_type=asset.asset_type,
                environment=asset.environment,
                expiry_date=item.expiry_date,
                owner_id=asset.owner_id,
                project_id=asset.project_id,
                service_name=asset.service_name,
                notes=asset.notes,
            ),
        )


def _summary(outcomes: Counter[SyncOutcome], ignored_count: int) -> SyncSummary:
    return SyncSummary(
        added=outcomes[SyncOutcome.ADDED],
        renewed=outcomes[SyncOutcome.RENEWED],
        updated=outcomes[SyncOutcome.UPDATED],
        unchanged=outcomes[SyncOutcome.UNCHANGED],
        ignored=ignored_count,
    )
