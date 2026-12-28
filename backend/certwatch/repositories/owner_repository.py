"""PostgreSQL persistence for owners."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import (
    DatabaseQueryError,
    DatabaseRow,
    DatabaseSession,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.owner import Owner
from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerNotFoundError
from certwatch.errors import CertWatchError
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

    def add(self, name: str, email: str) -> Owner:
        try:
            return self._insert_owner(name, email)
        except UniqueConstraintError as error:
            raise DuplicateOwnerEmailError(email) from error
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not add owner with email '{email}'."
            ) from error

    def list_all(self) -> list[Owner]:
        try:
            return self._fetch_owners()
        except DatabaseQueryError as error:
            raise OwnerRepositoryError("Could not list owners.") from error

    def email_exists(self, email: str) -> bool:
        try:
            return self._email_is_registered(email)
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not check owner email '{email}'."
            ) from error

    def email_belongs_to_other(self, email: str, owner_id: int) -> bool:
        try:
            return self._email_is_registered_elsewhere(email, owner_id)
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not check owner email '{email}'."
            ) from error

    def update(self, owner_id: int, name: str, email: str) -> Owner:
        try:
            return self._update_owner_row(owner_id, name, email)
        except UniqueConstraintError as error:
            raise DuplicateOwnerEmailError(email) from error
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not update owner #{owner_id}."
            ) from error

    def insert_row(
        self, session: DatabaseSession, name: str, email: str
    ) -> Owner:
        row = session.require_one(INSERT_OWNER, (name, email))
        return _owner_from_row(row)

    def update_row(
        self,
        session: DatabaseSession,
        owner_id: int,
        name: str,
        email: str,
    ) -> Owner:
        try:
            row = session.require_one(UPDATE_OWNER, (name, email, owner_id))
        except MissingDatabaseRowError as error:
            raise OwnerNotFoundError(owner_id) from error
        return _owner_from_row(row)

    def get_by_id(self, owner_id: int) -> Owner:
        try:
            return self._fetch_owner(owner_id)
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not load owner #{owner_id}."
            ) from error

    def _insert_owner(self, name: str, email: str) -> Owner:
        try:
            return self._insert_owner_row(name, email)
        except MissingDatabaseRowError as error:
            raise OwnerRepositoryError(
                f"Owner write for email '{email}' returned no row."
            ) from error

    def _insert_owner_row(self, name: str, email: str) -> Owner:
        with open_connection(self._settings) as session:
            row = session.require_one(INSERT_OWNER, (name, email))
            session.commit()
        return _owner_from_row(row)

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

    def _update_owner_row(self, owner_id: int, name: str, email: str) -> Owner:
        with open_connection(self._settings) as session:
            owner = self.update_row(session, owner_id, name, email)
            session.commit()
        return owner

    def _fetch_owner(self, owner_id: int) -> Owner:
        try:
            return self._fetch_owner_row(owner_id)
        except MissingDatabaseRowError as error:
            raise OwnerNotFoundError(owner_id) from error

    def _fetch_owner_row(self, owner_id: int) -> Owner:
        with open_connection(self._settings) as session:
            return _owner_from_row(
                session.require_one(SELECT_OWNER_BY_ID, (owner_id,))
            )


def _owner_from_row(row: DatabaseRow) -> Owner:
    return Owner(
        id=row.integer(COLUMN_ID),
        name=row.text(COLUMN_NAME),
        email=row.text(COLUMN_EMAIL),
    )
