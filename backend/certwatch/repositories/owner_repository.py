"""PostgreSQL persistence for owners."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import DatabaseRow, DatabaseSession, MissingDatabaseRowError
from certwatch.domain.owner import Owner
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.errors import CertWatchError
from certwatch.repositories.error_translation import (
    replacing_failure,
    translating_database_errors,
)
from certwatch.repositories.owner_sql import (
    COLUMN_EMAIL,
    COLUMN_ID,
    COLUMN_NAME,
    INSERT_OWNER,
    SELECT_OWNER_BY_ID,
    SELECT_OWNER_EMAIL,
    SELECT_OWNER_EMAIL_FOR_OTHER,
    SELECT_OWNERS,
    UPDATE_OWNER,
)


class OwnerRepositoryError(CertWatchError):
    """Raised when an owner database operation fails."""


class PostgresOwnerRepository:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def list_all(self) -> list[Owner]:
        with translating_database_errors(
            OwnerRepositoryError, "Could not list owners."
        ):
            return self._fetch_owners()

    def email_exists(self, email: str) -> bool:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not check owner email '{email}'."
        ):
            return self._email_is_registered(email)

    def email_belongs_to_other(self, email: str, owner_id: int) -> bool:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not check owner email '{email}'."
        ):
            return self._email_is_registered_elsewhere(email, owner_id)

    def insert_row(self, session: DatabaseSession, name: str, email: str) -> Owner:
        row = session.require_one(INSERT_OWNER, (name, email))
        return _owner_from_row(row)

    def update_row(
        self,
        session: DatabaseSession,
        owner_id: int,
        name: str,
        email: str,
    ) -> Owner:
        with replacing_failure(
            MissingDatabaseRowError, lambda: OwnerNotFoundError(owner_id)
        ):
            row = session.require_one(UPDATE_OWNER, (name, email, owner_id))
        return _owner_from_row(row)

    def get_by_id(self, owner_id: int) -> Owner:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not load owner #{owner_id}."
        ).replacing(MissingDatabaseRowError, lambda: OwnerNotFoundError(owner_id)):
            return self._fetch_owner(owner_id)

    def _fetch_owners(self) -> list[Owner]:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_OWNERS)
        return [_owner_from_row(row) for row in rows]

    def _email_is_registered(self, email: str) -> bool:
        with open_connection(self._settings) as session:
            return session.has_matching_row(SELECT_OWNER_EMAIL, (email,))

    def _email_is_registered_elsewhere(self, email: str, owner_id: int) -> bool:
        with open_connection(self._settings) as session:
            return session.has_matching_row(
                SELECT_OWNER_EMAIL_FOR_OTHER, (email, owner_id)
            )

    def _fetch_owner(self, owner_id: int) -> Owner:
        with open_connection(self._settings) as session:
            return _owner_from_row(session.require_one(SELECT_OWNER_BY_ID, (owner_id,)))


def _owner_from_row(row: DatabaseRow) -> Owner:
    return Owner(
        id=row.integer(COLUMN_ID),
        name=row.text(COLUMN_NAME),
        email=row.text(COLUMN_EMAIL),
    )
