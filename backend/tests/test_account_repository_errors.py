"""Checks for account repository error translation."""

from collections.abc import Callable

import pytest

from certwatch.db.session import (
    DatabaseQueryError,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.account import NewAccount
from certwatch.domain.account_errors import (
    AccountNotFoundError,
    DuplicateAccountEmailError,
)
from certwatch.domain.roles import ROLE_OWNER
from certwatch.repositories.account_repository import (
    AccountRepositoryError,
    PostgresAccountRepository,
)
from certwatch.repositories.account_sql import (
    INSERT_ACCOUNT,
    SELECT_ACCOUNT_BY_EMAIL,
    SELECT_ACCOUNT_BY_ID,
    SELECT_ACCOUNT_BY_OWNER_ID,
    SELECT_ACCOUNT_EMAIL,
    SELECT_ACCOUNT_EMAIL_FOR_OTHER,
    UPDATE_ACCOUNT_LOGIN,
)
from certwatch.repositories.owner_repository import PostgresOwnerRepository
from tests.database_fakes import (
    ROW_CIPHER,
    ROW_EMAIL,
    ROW_HASH,
    ROW_ID,
    ROW_NAME,
    ROW_OWNER_LOGIN,
    ROW_SECRET,
    TEST_SETTINGS,
    ScriptedSession,
)

RepositoryCall = Callable[[PostgresAccountRepository], object]
EMAIL_CHECK_FAILURE = f"Could not check account email '{ROW_EMAIL}'."


def _accounts() -> PostgresAccountRepository:
    return PostgresAccountRepository(
        TEST_SETTINGS, PostgresOwnerRepository(TEST_SETTINGS)
    )


def _add(accounts: PostgresAccountRepository) -> object:
    return accounts.add(
        NewAccount(
            email=ROW_EMAIL,
            secret=ROW_SECRET,
            role=ROLE_OWNER,
            owner_id=ROW_ID,
            display_name=ROW_NAME,
        )
    )


def _by_email(accounts: PostgresAccountRepository) -> object:
    return accounts.get_stored_by_email(ROW_EMAIL)


def _by_owner(accounts: PostgresAccountRepository) -> object:
    return accounts.get_stored_by_owner_id(ROW_ID)


def _by_id(accounts: PostgresAccountRepository) -> object:
    return accounts.get_by_id(ROW_ID)


@pytest.mark.parametrize(
    ("statement", "call", "message"),
    [
        (INSERT_ACCOUNT, _add, f"Could not add account for '{ROW_EMAIL}'."),
        (
            SELECT_ACCOUNT_BY_EMAIL,
            _by_email,
            f"Could not load account for '{ROW_EMAIL}'.",
        ),
        (
            SELECT_ACCOUNT_BY_OWNER_ID,
            _by_owner,
            f"Could not load account for owner #{ROW_ID}.",
        ),
        (SELECT_ACCOUNT_BY_ID, _by_id, f"Could not load account #{ROW_ID}."),
        (
            SELECT_ACCOUNT_EMAIL,
            lambda accounts: accounts.email_exists(ROW_EMAIL),
            EMAIL_CHECK_FAILURE,
        ),
        (
            SELECT_ACCOUNT_EMAIL_FOR_OTHER,
            lambda accounts: accounts.email_belongs_to_other(ROW_EMAIL, ROW_ID),
            EMAIL_CHECK_FAILURE,
        ),
    ],
)
def test_failed_account_query_names_the_operation(
    session: ScriptedSession, statement: str, call: RepositoryCall, message: str
) -> None:
    session.fail(statement, DatabaseQueryError)

    with pytest.raises(AccountRepositoryError) as raised:
        call(_accounts())

    assert str(raised.value) == message
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_duplicate_account_insert_reports_the_email(session: ScriptedSession) -> None:
    session.fail(INSERT_ACCOUNT, UniqueConstraintError)

    with pytest.raises(DuplicateAccountEmailError) as raised:
        _add(_accounts())

    assert raised.value.email == ROW_EMAIL


def test_account_insert_without_a_row_reports_the_write(
    session: ScriptedSession,
) -> None:
    session.fail(INSERT_ACCOUNT, MissingDatabaseRowError)

    with pytest.raises(AccountRepositoryError) as raised:
        _add(_accounts())

    assert str(raised.value) == f"Account write for '{ROW_EMAIL}' returned no row."


@pytest.mark.parametrize(
    ("statement", "call", "account_key"),
    [
        (SELECT_ACCOUNT_BY_EMAIL, _by_email, ROW_EMAIL),
        (SELECT_ACCOUNT_BY_OWNER_ID, _by_owner, str(ROW_ID)),
        (SELECT_ACCOUNT_BY_ID, _by_id, str(ROW_ID)),
    ],
)
def test_missing_account_row_reports_the_account(
    session: ScriptedSession, statement: str, call: RepositoryCall, account_key: str
) -> None:
    session.fail(statement, MissingDatabaseRowError)

    with pytest.raises(AccountNotFoundError) as raised:
        call(_accounts())

    assert raised.value.account_key == account_key


def test_login_update_for_a_missing_account_reports_the_owner(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_ACCOUNT_LOGIN, MissingDatabaseRowError)

    with pytest.raises(AccountNotFoundError) as raised:
        _accounts().update_owner_login_row(session, ROW_ID, ROW_OWNER_LOGIN)

    assert raised.value.account_key == str(ROW_ID)


def test_account_insert_keeps_the_column_order(session: ScriptedSession) -> None:
    _add(_accounts())

    assert session.statements == [
        (INSERT_ACCOUNT, (ROW_EMAIL, ROW_HASH, ROW_CIPHER, ROLE_OWNER, ROW_ID, True))
    ]
    assert session.commit_count == 1
