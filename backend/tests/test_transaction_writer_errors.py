"""Checks for renewal and reassignment writer error translation."""

import pytest

from certwatch.db.session import DatabaseQueryError, MissingDatabaseRowError
from certwatch.domain.asset_errors import AssetNotFoundError
from certwatch.domain.project_errors import ProjectNotFoundError
from certwatch.domain.renewal import NewRenewal
from certwatch.repositories.asset_repository import PostgresAssetRepository
from certwatch.repositories.asset_sql import (
    UPDATE_ASSET_EXPIRY,
    UPDATE_ASSET_OWNERS_FOR_PROJECT,
)
from certwatch.repositories.project_reassignment_writer import (
    PostgresProjectReassignmentWriter,
    ProjectReassignmentError,
)
from certwatch.repositories.project_repository import PostgresProjectRepository
from certwatch.repositories.project_sql import UPDATE_PROJECT_OWNER
from certwatch.repositories.renewal_repository import (
    PostgresRenewalRepository,
    RenewalRepositoryError,
)
from certwatch.repositories.renewal_sql import INSERT_RENEWAL
from certwatch.repositories.renewal_writer import PostgresRenewalWriter
from tests.database_fakes import (
    ROW_DATE,
    ROW_ID,
    ROW_MOMENT,
    TEST_SETTINGS,
    ScriptedSession,
)

NEW_RENEWAL = NewRenewal(
    asset_id=ROW_ID,
    old_expiry_date=ROW_DATE,
    new_expiry_date=ROW_DATE,
    renewed_on=ROW_DATE,
    renewed_at=ROW_MOMENT,
)


def _renew() -> object:
    writer = PostgresRenewalWriter(
        TEST_SETTINGS,
        PostgresAssetRepository(TEST_SETTINGS),
        PostgresRenewalRepository(TEST_SETTINGS),
    )
    return writer.record_renewal_and_update_expiry(NEW_RENEWAL)


def _reassign() -> object:
    writer = PostgresProjectReassignmentWriter(
        TEST_SETTINGS,
        PostgresProjectRepository(TEST_SETTINGS),
        PostgresAssetRepository(TEST_SETTINGS),
    )
    return writer.reassign(ROW_ID, ROW_ID)


def test_failed_renewal_write_names_the_asset(session: ScriptedSession) -> None:
    session.fail(INSERT_RENEWAL, DatabaseQueryError)

    with pytest.raises(RenewalRepositoryError) as raised:
        _renew()

    assert str(raised.value) == f"Could not renew asset #{ROW_ID}."
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_renewal_of_a_missing_asset_reports_the_asset(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_ASSET_EXPIRY, MissingDatabaseRowError)

    with pytest.raises(AssetNotFoundError):
        _renew()


def test_failed_reassignment_write_names_the_project(session: ScriptedSession) -> None:
    session.fail(UPDATE_ASSET_OWNERS_FOR_PROJECT, DatabaseQueryError)

    with pytest.raises(ProjectReassignmentError) as raised:
        _reassign()

    assert str(raised.value) == f"Could not reassign project #{ROW_ID}."
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_reassignment_of_a_missing_project_reports_the_project(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_PROJECT_OWNER, MissingDatabaseRowError)

    with pytest.raises(ProjectNotFoundError):
        _reassign()
