"""Checks for owner repository error translation."""

from collections.abc import Callable

import pytest

from certwatch.db.session import DatabaseQueryError, MissingDatabaseRowError
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.repositories.owner_repository import (
    OwnerRepositoryError,
    PostgresOwnerRepository,
)
from certwatch.repositories.owner_sql import (
    SELECT_OWNER_BY_ID,
    SELECT_OWNER_EMAIL,
    SELECT_OWNER_EMAIL_FOR_OTHER,
    SELECT_OWNERS,
    UPDATE_OWNER,
)
from tests.database_fakes import (
    ROW_EMAIL,
    ROW_ID,
    ROW_OWNER_LOGIN,
    TEST_SETTINGS,
    ScriptedSession,
)

RepositoryCall = Callable[[PostgresOwnerRepository], object]
EMAIL_CHECK_FAILURE = f"Could not check owner email '{ROW_EMAIL}'."


@pytest.mark.parametrize(
    ("statement", "call", "message"),
    [
        (SELECT_OWNERS, PostgresOwnerRepository.list_all, "Could not list owners."),
        (
            SELECT_OWNER_EMAIL,
            lambda owners: owners.email_exists(ROW_EMAIL),
            EMAIL_CHECK_FAILURE,
        ),
        (
            SELECT_OWNER_EMAIL_FOR_OTHER,
            lambda owners: owners.email_belongs_to_other(ROW_EMAIL, ROW_ID),
            EMAIL_CHECK_FAILURE,
        ),
        (
            SELECT_OWNER_BY_ID,
            lambda owners: owners.get_by_id(ROW_ID),
            f"Could not load owner #{ROW_ID}.",
        ),
    ],
)
def test_failed_owner_query_names_the_operation(
    session: ScriptedSession, statement: str, call: RepositoryCall, message: str
) -> None:
    session.fail(statement, DatabaseQueryError)

    with pytest.raises(OwnerRepositoryError) as raised:
        call(PostgresOwnerRepository(TEST_SETTINGS))

    assert str(raised.value) == message
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_missing_owner_row_reports_the_owner(session: ScriptedSession) -> None:
    session.fail(SELECT_OWNER_BY_ID, MissingDatabaseRowError)

    with pytest.raises(OwnerNotFoundError) as raised:
        PostgresOwnerRepository(TEST_SETTINGS).get_by_id(ROW_ID)

    assert raised.value.owner_id == ROW_ID


def test_update_for_a_missing_owner_reports_the_owner(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_OWNER, MissingDatabaseRowError)

    with pytest.raises(OwnerNotFoundError):
        PostgresOwnerRepository(TEST_SETTINGS).update_row(
            session, ROW_ID, ROW_OWNER_LOGIN
        )
