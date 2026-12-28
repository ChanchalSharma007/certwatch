"""Checks for access token and renewal repository error translation."""

from collections.abc import Callable

import pytest

from certwatch.db.session import DatabaseQueryError, MissingDatabaseRowError
from certwatch.domain.account_errors import AccessTokenNotFoundError
from certwatch.repositories.access_token_repository import (
    AccessTokenRepositoryError,
    PostgresAccessTokenRepository,
)
from certwatch.repositories.access_token_sql import (
    DELETE_ACCESS_TOKEN_BY_HASH,
    INSERT_ACCESS_TOKEN,
    SELECT_ACCESS_TOKEN_BY_HASH,
)
from certwatch.repositories.renewal_repository import (
    PostgresRenewalRepository,
    RenewalRepositoryError,
)
from certwatch.repositories.renewal_sql import SELECT_RENEWALS_FOR_ASSET
from tests.database_fakes import (
    ROW_HASH,
    ROW_ID,
    ROW_MOMENT,
    TEST_SETTINGS,
    ScriptedSession,
)

TokenCall = Callable[[PostgresAccessTokenRepository], object]


def _add(tokens: PostgresAccessTokenRepository) -> object:
    return tokens.add(ROW_ID, ROW_HASH, ROW_MOMENT)


@pytest.mark.parametrize(
    ("statement", "call", "message"),
    [
        (INSERT_ACCESS_TOKEN, _add, "Could not store the login token."),
        (
            SELECT_ACCESS_TOKEN_BY_HASH,
            lambda tokens: tokens.get_by_hash(ROW_HASH),
            "Could not load the login token.",
        ),
        (
            DELETE_ACCESS_TOKEN_BY_HASH,
            lambda tokens: tokens.delete_by_hash(ROW_HASH),
            "Could not revoke the login token.",
        ),
    ],
)
def test_failed_token_query_names_the_operation(
    session: ScriptedSession, statement: str, call: TokenCall, message: str
) -> None:
    session.fail(statement, DatabaseQueryError)

    with pytest.raises(AccessTokenRepositoryError) as raised:
        call(PostgresAccessTokenRepository(TEST_SETTINGS))

    assert str(raised.value) == message
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_token_insert_without_a_row_reports_the_write(
    session: ScriptedSession,
) -> None:
    session.fail(INSERT_ACCESS_TOKEN, MissingDatabaseRowError)

    with pytest.raises(AccessTokenRepositoryError) as raised:
        _add(PostgresAccessTokenRepository(TEST_SETTINGS))

    assert str(raised.value) == "Access token write returned no row."


def test_missing_token_row_reports_the_token(session: ScriptedSession) -> None:
    session.fail(SELECT_ACCESS_TOKEN_BY_HASH, MissingDatabaseRowError)

    with pytest.raises(AccessTokenNotFoundError):
        PostgresAccessTokenRepository(TEST_SETTINGS).get_by_hash(ROW_HASH)


def test_failed_renewal_listing_names_the_asset(session: ScriptedSession) -> None:
    session.fail(SELECT_RENEWALS_FOR_ASSET, DatabaseQueryError)

    with pytest.raises(RenewalRepositoryError) as raised:
        PostgresRenewalRepository(TEST_SETTINGS).list_for_asset(ROW_ID)

    assert str(raised.value) == f"Could not list renewal history for asset #{ROW_ID}."
    assert isinstance(raised.value.__cause__, DatabaseQueryError)
