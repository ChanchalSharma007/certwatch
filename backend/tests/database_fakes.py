"""Scripted database session for repository tests."""

from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from types import ModuleType

import pytest

from certwatch.config.settings import Settings
from certwatch.config.settings_keys import (
    DEFAULT_ADMIN_NAME,
    DEFAULT_DB_PORT,
    DEFAULT_DUE_SOON_DAYS,
    DEFAULT_TOKEN_HOURS,
)
from certwatch.db.session import (
    DatabaseQueryError,
    DatabaseRow,
    MissingDatabaseRowError,
)
from certwatch.domain.account import LoginSecret
from certwatch.domain.asset_values import (
    ASSET_TYPE_CERTIFICATE,
    ENVIRONMENT_PROD,
    LIFECYCLE_STATUS_ACTIVE,
)
from certwatch.domain.owner import OwnerLogin
from certwatch.domain.roles import ROLE_OWNER
from certwatch.repositories import (
    access_token_repository,
    access_token_sql,
    account_repository,
    account_sql,
    asset_repository,
    asset_sql,
    owner_login_writer,
    owner_repository,
    owner_sql,
    project_reassignment_writer,
    project_repository,
    project_sql,
    renewal_repository,
    renewal_sql,
    renewal_writer,
)

ROW_ID = 7
ROW_NAME = "Alice Platform"
ROW_EMAIL = "alice@example.com"
ROW_DATE = "2027-01-15"
ROW_MOMENT = datetime(2027, 1, 1, tzinfo=UTC)
ROW_HASH = "stored-hash"
ROW_CIPHER = "stored-cipher"
QUERY_FAILURE = "query failed"
ROW_SECRET = LoginSecret(password_hash=ROW_HASH, password_cipher=ROW_CIPHER)
ROW_OWNER_LOGIN = OwnerLogin(name=ROW_NAME, email=ROW_EMAIL, secret=ROW_SECRET)

TEST_SETTINGS = Settings(
    db_host="localhost",
    db_port=DEFAULT_DB_PORT,
    db_name="certwatch",
    db_user="cert_user",
    db_password="secret",
    due_soon_days=DEFAULT_DUE_SOON_DAYS,
    token_hours=DEFAULT_TOKEN_HOURS,
    admin_name=DEFAULT_ADMIN_NAME,
    admin_email="",
    admin_password="",
    secret_key="test-secret",
)

CONNECTION_MODULES: tuple[ModuleType, ...] = (
    access_token_repository,
    account_repository,
    asset_repository,
    owner_repository,
    project_repository,
    renewal_repository,
)
TRANSACTION_MODULES: tuple[ModuleType, ...] = (
    owner_login_writer,
    project_reassignment_writer,
    renewal_writer,
)

ANY_ROW = DatabaseRow(
    {
        owner_sql.COLUMN_ID: ROW_ID,
        owner_sql.COLUMN_NAME: ROW_NAME,
        owner_sql.COLUMN_EMAIL: ROW_EMAIL,
        project_sql.COLUMN_OWNER_ID: ROW_ID,
        asset_sql.COLUMN_ASSET_TYPE: ASSET_TYPE_CERTIFICATE,
        asset_sql.COLUMN_ENVIRONMENT: ENVIRONMENT_PROD,
        asset_sql.COLUMN_EXPIRY_DATE: ROW_DATE,
        asset_sql.COLUMN_PROJECT_ID: ROW_ID,
        asset_sql.COLUMN_SERVICE_NAME: ROW_NAME,
        asset_sql.COLUMN_NOTES: "",
        asset_sql.COLUMN_STATUS: LIFECYCLE_STATUS_ACTIVE,
        renewal_sql.COLUMN_ASSET_ID: ROW_ID,
        renewal_sql.COLUMN_OLD_EXPIRY_DATE: ROW_DATE,
        renewal_sql.COLUMN_NEW_EXPIRY_DATE: ROW_DATE,
        renewal_sql.COLUMN_RENEWED_ON: ROW_DATE,
        renewal_sql.COLUMN_RENEWED_AT: ROW_MOMENT,
        renewal_sql.COLUMN_NOTE: "",
        account_sql.COLUMN_PASSWORD_HASH: ROW_HASH,
        account_sql.COLUMN_PASSWORD_CIPHER: ROW_CIPHER,
        account_sql.COLUMN_ROLE: ROLE_OWNER,
        account_sql.COLUMN_IS_ACTIVE: True,
        access_token_sql.COLUMN_ACCOUNT_ID: ROW_ID,
        access_token_sql.COLUMN_TOKEN_HASH: ROW_HASH,
        access_token_sql.COLUMN_EXPIRES_AT: ROW_MOMENT,
    }
)


class ScriptedSession:
    def __init__(self) -> None:
        self._failures: dict[str, type[DatabaseQueryError]] = {}
        self.statements: list[tuple[str, tuple[object, ...]]] = []
        self.commit_count = 0

    def fail(self, statement: str, error_type: type[DatabaseQueryError]) -> None:
        self._failures[statement] = error_type

    def execute(self, statement: str, parameters: tuple[object, ...] = ()) -> None:
        self._run(statement, parameters)

    def require_one(
        self, statement: str, parameters: tuple[object, ...] = ()
    ) -> DatabaseRow:
        self._run(statement, parameters)
        return ANY_ROW

    def has_matching_row(
        self, statement: str, parameters: tuple[object, ...] = ()
    ) -> bool:
        return bool(self.fetch_all(statement, parameters))

    def fetch_all(
        self, statement: str, parameters: tuple[object, ...] = ()
    ) -> list[DatabaseRow]:
        if self._failures.get(statement) is MissingDatabaseRowError:
            self.statements.append((statement, parameters))
            return []
        self._run(statement, parameters)
        return [ANY_ROW]

    def commit(self) -> None:
        self.commit_count += 1

    def _run(self, statement: str, parameters: tuple[object, ...]) -> None:
        self.statements.append((statement, parameters))
        failure = self._failures.get(statement)
        if failure is not None:
            raise failure(QUERY_FAILURE)


def install_scripted_session(monkeypatch: pytest.MonkeyPatch) -> ScriptedSession:
    session = ScriptedSession()

    @contextmanager
    def open_scripted_connection(settings: Settings) -> Iterator[ScriptedSession]:
        yield session

    @contextmanager
    def open_scripted_transaction(settings: Settings) -> Iterator[ScriptedSession]:
        yield session
        session.commit()

    for module in CONNECTION_MODULES:
        monkeypatch.setattr(module, "open_connection", open_scripted_connection)
    for module in TRANSACTION_MODULES:
        monkeypatch.setattr(module, "open_transaction", open_scripted_transaction)
    return session
