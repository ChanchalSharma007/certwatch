"""PostgreSQL persistence for login access tokens."""

from datetime import datetime

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import DatabaseRow, MissingDatabaseRowError
from certwatch.domain.account_errors import AccessTokenNotFoundError
from certwatch.errors import CertWatchError
from certwatch.repositories.access_token_sql import (
    COLUMN_ACCOUNT_ID,
    COLUMN_EXPIRES_AT,
    COLUMN_ID,
    COLUMN_TOKEN_HASH,
    DELETE_ACCESS_TOKEN_BY_HASH,
    INSERT_ACCESS_TOKEN,
    SELECT_ACCESS_TOKEN_BY_HASH,
)
from certwatch.repositories.error_translation import translating_database_errors


class AccessTokenRepositoryError(CertWatchError):
    """Raised when an access token database operation fails."""


class StoredAccessToken:
    def __init__(
        self, token_id: int, account_id: int, token_hash: str, expires_at: datetime
    ) -> None:
        self.id = token_id
        self.account_id = account_id
        self.token_hash = token_hash
        self.expires_at = expires_at


class PostgresAccessTokenRepository:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def add(
        self, account_id: int, token_hash: str, expires_at: datetime
    ) -> StoredAccessToken:
        with translating_database_errors(
            AccessTokenRepositoryError, "Could not store the login token."
        ).replacing(
            MissingDatabaseRowError,
            lambda: AccessTokenRepositoryError("Access token write returned no row."),
        ):
            return self._insert_token(account_id, token_hash, expires_at)

    def get_by_hash(self, token_hash: str) -> StoredAccessToken:
        with translating_database_errors(
            AccessTokenRepositoryError, "Could not load the login token."
        ):
            return self._fetch_token(token_hash)

    def delete_by_hash(self, token_hash: str) -> None:
        with translating_database_errors(
            AccessTokenRepositoryError, "Could not revoke the login token."
        ):
            self._delete_token(token_hash)

    def _insert_token(
        self, account_id: int, token_hash: str, expires_at: datetime
    ) -> StoredAccessToken:
        with open_connection(self._settings) as session:
            row = session.require_one(
                INSERT_ACCESS_TOKEN, (account_id, token_hash, expires_at)
            )
            session.commit()
        return _token_from_row(row)

    def _fetch_token(self, token_hash: str) -> StoredAccessToken:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_ACCESS_TOKEN_BY_HASH, (token_hash,))
        if not rows:
            raise AccessTokenNotFoundError()
        return _token_from_row(rows[0])

    def _delete_token(self, token_hash: str) -> None:
        with open_connection(self._settings) as session:
            session.execute(DELETE_ACCESS_TOKEN_BY_HASH, (token_hash,))
            session.commit()


def _token_from_row(row: DatabaseRow) -> StoredAccessToken:
    return StoredAccessToken(
        token_id=row.integer(COLUMN_ID),
        account_id=row.integer(COLUMN_ACCOUNT_ID),
        token_hash=row.text(COLUMN_TOKEN_HASH),
        expires_at=row.moment(COLUMN_EXPIRES_AT),
    )
