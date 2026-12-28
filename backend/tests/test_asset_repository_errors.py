"""Checks for asset repository error translation."""

from collections.abc import Callable

import pytest

from certwatch.db.session import (
    DatabaseQueryError,
    ForeignKeyConstraintError,
    MissingDatabaseRowError,
)
from certwatch.domain.asset_errors import AssetNotFoundError
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.repositories.asset_repository import (
    AssetRepositoryError,
    PostgresAssetRepository,
)
from certwatch.repositories.asset_sql import (
    DELETE_ASSET,
    INSERT_ASSET,
    SELECT_ASSET_BY_ID,
    SELECT_ASSETS,
    SELECT_ASSETS_FOR_PROJECT,
    UPDATE_ASSET,
    UPDATE_ASSET_EXPIRY,
)
from certwatch.repositories.renewal_sql import DELETE_RENEWALS_FOR_ASSET
from tests.asset_builders import DEFAULT_ASSET_NAME, valid_asset_update, valid_new_asset
from tests.database_fakes import ROW_DATE, ROW_ID, TEST_SETTINGS, ScriptedSession
from tests.owner_builders import DEFAULT_OWNER_ID

RepositoryCall = Callable[[PostgresAssetRepository], object]


def _add(assets: PostgresAssetRepository) -> object:
    return assets.add(valid_new_asset())


def _update(assets: PostgresAssetRepository) -> object:
    return assets.update(ROW_ID, valid_asset_update())


def _get(assets: PostgresAssetRepository) -> object:
    return assets.get_by_id(ROW_ID)


def _delete(assets: PostgresAssetRepository) -> object:
    return assets.delete(ROW_ID)


@pytest.mark.parametrize(
    ("statement", "call", "message"),
    [
        (INSERT_ASSET, _add, f"Could not add asset '{DEFAULT_ASSET_NAME}'."),
        (SELECT_ASSETS, PostgresAssetRepository.list_all, "Could not list assets."),
        (
            SELECT_ASSETS_FOR_PROJECT,
            lambda assets: assets.list_for_project(ROW_ID),
            f"Could not list assets for project #{ROW_ID}.",
        ),
        (SELECT_ASSET_BY_ID, _get, f"Could not load asset #{ROW_ID}."),
        (UPDATE_ASSET, _update, f"Could not update asset #{ROW_ID}."),
        (DELETE_RENEWALS_FOR_ASSET, _delete, f"Could not delete asset #{ROW_ID}."),
        (DELETE_ASSET, _delete, f"Could not delete asset #{ROW_ID}."),
    ],
)
def test_failed_asset_query_names_the_operation(
    session: ScriptedSession, statement: str, call: RepositoryCall, message: str
) -> None:
    session.fail(statement, DatabaseQueryError)

    with pytest.raises(AssetRepositoryError) as raised:
        call(PostgresAssetRepository(TEST_SETTINGS))

    assert str(raised.value) == message
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


@pytest.mark.parametrize(
    ("statement", "call"), [(INSERT_ASSET, _add), (UPDATE_ASSET, _update)]
)
def test_asset_write_for_a_missing_owner_reports_the_owner(
    session: ScriptedSession, statement: str, call: RepositoryCall
) -> None:
    session.fail(statement, ForeignKeyConstraintError)

    with pytest.raises(OwnerNotFoundError) as raised:
        call(PostgresAssetRepository(TEST_SETTINGS))

    assert raised.value.owner_id == DEFAULT_OWNER_ID


@pytest.mark.parametrize(
    ("statement", "call"),
    [(SELECT_ASSET_BY_ID, _get), (UPDATE_ASSET, _update), (DELETE_ASSET, _delete)],
)
def test_missing_asset_row_reports_the_asset(
    session: ScriptedSession, statement: str, call: RepositoryCall
) -> None:
    session.fail(statement, MissingDatabaseRowError)

    with pytest.raises(AssetNotFoundError) as raised:
        call(PostgresAssetRepository(TEST_SETTINGS))

    assert raised.value.asset_id == ROW_ID


def test_asset_insert_without_a_row_reports_the_write(
    session: ScriptedSession,
) -> None:
    session.fail(INSERT_ASSET, MissingDatabaseRowError)

    with pytest.raises(AssetRepositoryError) as raised:
        _add(PostgresAssetRepository(TEST_SETTINGS))

    assert str(raised.value) == (
        f"Asset write for '{DEFAULT_ASSET_NAME}' returned no row."
    )


def test_expiry_update_for_a_missing_asset_reports_the_asset(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_ASSET_EXPIRY, MissingDatabaseRowError)

    with pytest.raises(AssetNotFoundError):
        PostgresAssetRepository(TEST_SETTINGS).update_expiry(session, ROW_ID, ROW_DATE)


def test_asset_insert_commits_and_returns_the_saved_asset(
    session: ScriptedSession,
) -> None:
    asset = PostgresAssetRepository(TEST_SETTINGS).add(valid_new_asset())

    assert asset.id == ROW_ID
    assert session.commit_count == 1


def test_asset_delete_removes_renewals_first_and_commits_once(
    session: ScriptedSession,
) -> None:
    PostgresAssetRepository(TEST_SETTINGS).delete(ROW_ID)

    assert session.statements == [
        (DELETE_RENEWALS_FOR_ASSET, (ROW_ID,)),
        (DELETE_ASSET, (ROW_ID,)),
    ]
    assert session.commit_count == 1


def test_failed_asset_delete_does_not_commit(session: ScriptedSession) -> None:
    session.fail(DELETE_ASSET, MissingDatabaseRowError)

    with pytest.raises(AssetNotFoundError):
        _delete(PostgresAssetRepository(TEST_SETTINGS))

    assert session.commit_count == 0
