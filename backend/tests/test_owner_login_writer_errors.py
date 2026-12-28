"""Checks for owner login writer error translation."""

import pytest

from certwatch.db.session import (
    DatabaseQueryError,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.account_errors import (
    AccountNotFoundError,
    DuplicateAccountEmailError,
)
from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerNotFoundError
from certwatch.domain.roles import ROLE_OWNER
from certwatch.errors import CertWatchError
from certwatch.repositories.account_repository import PostgresAccountRepository
from certwatch.repositories.account_sql import INSERT_ACCOUNT, UPDATE_ACCOUNT_LOGIN
from certwatch.repositories.owner_login_writer import PostgresOwnerLoginWriter
from certwatch.repositories.owner_repository import (
    OwnerRepositoryError,
    PostgresOwnerRepository,
)
from certwatch.repositories.owner_sql import INSERT_OWNER, UPDATE_OWNER
from tests.database_fakes import (
    ROW_CIPHER,
    ROW_EMAIL,
    ROW_HASH,
    ROW_ID,
    ROW_NAME,
    TEST_SETTINGS,
    ScriptedSession,
)


def _writer() -> PostgresOwnerLoginWriter:
    owners = PostgresOwnerRepository(TEST_SETTINGS)
    accounts = PostgresAccountRepository(TEST_SETTINGS, owners)
    return PostgresOwnerLoginWriter(TEST_SETTINGS, owners, accounts)


def _add() -> object:
    return _writer().add_owner_login(ROW_NAME, ROW_EMAIL, ROW_HASH, ROW_CIPHER)


def _update() -> object:
    return _writer().update_owner_login(
        ROW_ID, ROW_NAME, ROW_EMAIL, ROW_HASH, ROW_CIPHER
    )


@pytest.mark.parametrize(
    ("statement", "failure", "expected"),
    [
        (INSERT_OWNER, UniqueConstraintError, DuplicateOwnerEmailError),
        (INSERT_ACCOUNT, UniqueConstraintError, DuplicateAccountEmailError),
    ],
)
def test_duplicate_owner_login_insert_reports_the_duplicate(
    session: ScriptedSession,
    statement: str,
    failure: type[DatabaseQueryError],
    expected: type[CertWatchError],
) -> None:
    session.fail(statement, failure)

    with pytest.raises(expected):
        _add()


def test_failed_owner_login_insert_names_the_email(session: ScriptedSession) -> None:
    session.fail(INSERT_ACCOUNT, DatabaseQueryError)

    with pytest.raises(OwnerRepositoryError) as raised:
        _add()

    assert str(raised.value) == f"Could not add owner with email '{ROW_EMAIL}'."
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


@pytest.mark.parametrize(
    ("statement", "failure", "expected"),
    [
        (UPDATE_OWNER, UniqueConstraintError, DuplicateOwnerEmailError),
        (UPDATE_ACCOUNT_LOGIN, UniqueConstraintError, DuplicateOwnerEmailError),
        (UPDATE_OWNER, MissingDatabaseRowError, OwnerNotFoundError),
        (UPDATE_ACCOUNT_LOGIN, MissingDatabaseRowError, AccountNotFoundError),
    ],
)
def test_rejected_owner_login_update_keeps_its_domain_error(
    session: ScriptedSession,
    statement: str,
    failure: type[DatabaseQueryError],
    expected: type[CertWatchError],
) -> None:
    session.fail(statement, failure)

    with pytest.raises(expected):
        _update()


def test_failed_owner_login_update_names_the_owner(session: ScriptedSession) -> None:
    session.fail(UPDATE_OWNER, DatabaseQueryError)

    with pytest.raises(OwnerRepositoryError) as raised:
        _update()

    assert str(raised.value) == f"Could not update owner #{ROW_ID}."
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_owner_login_insert_writes_both_rows_in_one_transaction(
    session: ScriptedSession,
) -> None:
    _add()

    assert session.statements == [
        (INSERT_OWNER, (ROW_NAME, ROW_EMAIL)),
        (INSERT_ACCOUNT, (ROW_EMAIL, ROW_HASH, ROW_CIPHER, ROLE_OWNER, ROW_ID, True)),
    ]
    assert session.commit_count == 1


def test_owner_login_update_writes_both_rows_in_one_transaction(
    session: ScriptedSession,
) -> None:
    _update()

    assert session.statements == [
        (UPDATE_OWNER, (ROW_NAME, ROW_EMAIL, ROW_ID)),
        (UPDATE_ACCOUNT_LOGIN, (ROW_EMAIL, ROW_HASH, ROW_CIPHER, ROW_ID)),
    ]
    assert session.commit_count == 1
