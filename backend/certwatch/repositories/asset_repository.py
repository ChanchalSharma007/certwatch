"""PostgreSQL persistence for assets."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import (
    DatabaseSession,
    ForeignKeyConstraintError,
    MissingDatabaseRowError,
)
from certwatch.domain.asset import Asset, AssetUpdate, NewAsset
from certwatch.domain.asset_errors import AssetNotFoundError
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.errors import CertWatchError
from certwatch.repositories.asset_mapping import (
    asset_from_row,
    insert_values,
    update_values,
)
from certwatch.repositories.asset_sql import (
    DELETE_ASSET,
    INSERT_ASSET,
    SELECT_ASSET_BY_ID,
    SELECT_ASSETS,
    SELECT_ASSETS_FOR_PROJECT,
    UPDATE_ASSET,
    UPDATE_ASSET_EXPIRY,
    UPDATE_ASSET_OWNERS_FOR_PROJECT,
)
from certwatch.repositories.error_translation import (
    replacing_failure,
    translating_database_errors,
)
from certwatch.repositories.renewal_sql import DELETE_RENEWALS_FOR_ASSET


class AssetRepositoryError(CertWatchError):
    """Raised when an asset database operation fails."""


class PostgresAssetRepository:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def add(self, new_asset: NewAsset) -> Asset:
        with (
            translating_database_errors(
                AssetRepositoryError, f"Could not add asset '{new_asset.name}'."
            )
            .replacing(
                ForeignKeyConstraintError,
                lambda: OwnerNotFoundError(new_asset.owner_id),
            )
            .replacing(
                MissingDatabaseRowError,
                lambda: AssetRepositoryError(
                    f"Asset write for '{new_asset.name}' returned no row."
                ),
            )
        ):
            return self._insert_asset(new_asset)

    def list_all(self) -> list[Asset]:
        with translating_database_errors(
            AssetRepositoryError, "Could not list assets."
        ):
            return self._fetch_assets()

    def list_for_project(self, project_id: int) -> list[Asset]:
        with translating_database_errors(
            AssetRepositoryError, f"Could not list assets for project #{project_id}."
        ):
            return self._fetch_assets_for_project(project_id)

    def get_by_id(self, asset_id: int) -> Asset:
        with translating_database_errors(
            AssetRepositoryError, f"Could not load asset #{asset_id}."
        ).replacing(MissingDatabaseRowError, lambda: AssetNotFoundError(asset_id)):
            return self._fetch_asset(asset_id)

    def update(self, asset_id: int, asset_update: AssetUpdate) -> Asset:
        with (
            translating_database_errors(
                AssetRepositoryError, f"Could not update asset #{asset_id}."
            )
            .replacing(
                ForeignKeyConstraintError,
                lambda: OwnerNotFoundError(asset_update.owner_id),
            )
            .replacing(MissingDatabaseRowError, lambda: AssetNotFoundError(asset_id))
        ):
            return self._update_asset(asset_id, asset_update)

    def delete(self, asset_id: int) -> None:
        with translating_database_errors(
            AssetRepositoryError, f"Could not delete asset #{asset_id}."
        ).replacing(MissingDatabaseRowError, lambda: AssetNotFoundError(asset_id)):
            self._delete_asset_with_renewals(asset_id)

    def update_owners_for_project(
        self, session: DatabaseSession, project_id: int, owner_id: int
    ) -> None:
        session.execute(UPDATE_ASSET_OWNERS_FOR_PROJECT, (owner_id, project_id))

    def update_expiry(
        self, session: DatabaseSession, asset_id: int, expiry_date: str
    ) -> Asset:
        with replacing_failure(
            MissingDatabaseRowError, lambda: AssetNotFoundError(asset_id)
        ):
            return self._update_expiry_row(session, asset_id, expiry_date)

    def _insert_asset(self, new_asset: NewAsset) -> Asset:
        with open_connection(self._settings) as session:
            row = session.require_one(INSERT_ASSET, insert_values(new_asset))
            session.commit()
        return asset_from_row(row)

    def _fetch_assets(self) -> list[Asset]:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_ASSETS)
        return [asset_from_row(row) for row in rows]

    def _fetch_assets_for_project(self, project_id: int) -> list[Asset]:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_ASSETS_FOR_PROJECT, (project_id,))
        return [asset_from_row(row) for row in rows]

    def _fetch_asset(self, asset_id: int) -> Asset:
        with open_connection(self._settings) as session:
            return asset_from_row(session.require_one(SELECT_ASSET_BY_ID, (asset_id,)))

    def _update_asset(self, asset_id: int, asset_update: AssetUpdate) -> Asset:
        with open_connection(self._settings) as session:
            row = session.require_one(
                UPDATE_ASSET, update_values(asset_id, asset_update)
            )
            session.commit()
        return asset_from_row(row)

    def _delete_asset_with_renewals(self, asset_id: int) -> None:
        with open_connection(self._settings) as session:
            session.execute(DELETE_RENEWALS_FOR_ASSET, (asset_id,))
            session.require_one(DELETE_ASSET, (asset_id,))
            session.commit()

    def _update_expiry_row(
        self, session: DatabaseSession, asset_id: int, expiry_date: str
    ) -> Asset:
        return asset_from_row(
            session.require_one(UPDATE_ASSET_EXPIRY, (expiry_date, asset_id))
        )
