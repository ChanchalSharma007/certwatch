"""PostgreSQL persistence for login accounts."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import (
    DatabaseRow,
    DatabaseSession,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.account import Account
from certwatch.domain.account_errors import (
    AccountNotFoundError,
    DuplicateAccountEmailError,
)
from certwatch.domain.roles import ROLE_OWNER
from certwatch.errors import CertWatchError
from certwatch.repositories.account_mapping import (
    StoredAccount,
    stored_account_from_row,
)
from certwatch.repositories.account_sql import (
    COLUMN_EMAIL,
    COLUMN_OWNER_ID,
    INSERT_ACCOUNT,
    SELECT_ACCOUNT_BY_EMAIL,
    SELECT_ACCOUNT_BY_ID,
    SELECT_ACCOUNT_BY_OWNER_ID,
    SELECT_ACCOUNT_EMAIL,
    SELECT_ACCOUNT_EMAIL_FOR_OTHER,
    UPDATE_ACCOUNT_LOGIN,
)
from certwatch.repositories.error_translation import (
    replacing_failure,
    translating_database_errors,
)
from certwatch.repositories.owner_repository import PostgresOwnerRepository


class AccountRepositoryError(CertWatchError):
    """Raised when an account database operation fails."""


class PostgresAccountRepository:
    def __init__(self, settings: Settings, owners: PostgresOwnerRepository) -> None:
        self._settings = settings
        self._owners = owners

    def add(
        self,
        email: str,
        password_hash: str,
        role: str,
        owner_id: int | None,
        display_name: str,
        password_cipher: str,
    ) -> Account:
        with (
            translating_database_errors(
                AccountRepositoryError, f"Could not add account for '{email}'."
            )
            .replacing(UniqueConstraintError, lambda: DuplicateAccountEmailError(email))
            .replacing(
                MissingDatabaseRowError,
                lambda: AccountRepositoryError(
                    f"Account write for '{email}' returned no row."
                ),
            )
        ):
            return self._insert_account(
                email, password_hash, role, owner_id, display_name, password_cipher
            )

    def get_stored_by_email(self, email: str) -> StoredAccount:
        with translating_database_errors(
            AccountRepositoryError, f"Could not load account for '{email}'."
        ):
            return self._fetch_stored_by_email(email)

    def get_stored_by_owner_id(self, owner_id: int) -> StoredAccount:
        with translating_database_errors(
            AccountRepositoryError, f"Could not load account for owner #{owner_id}."
        ):
            return self._fetch_stored_by_owner_id(owner_id)

    def get_by_id(self, account_id: int) -> Account:
        with translating_database_errors(
            AccountRepositoryError, f"Could not load account #{account_id}."
        ).replacing(
            MissingDatabaseRowError, lambda: AccountNotFoundError(str(account_id))
        ):
            return self._fetch_account(account_id)

    def email_exists(self, email: str) -> bool:
        with translating_database_errors(
            AccountRepositoryError, f"Could not check account email '{email}'."
        ):
            return self._email_is_registered(email)

    def email_belongs_to_other(self, email: str, account_id: int) -> bool:
        with translating_database_errors(
            AccountRepositoryError, f"Could not check account email '{email}'."
        ):
            return self._email_is_registered_elsewhere(email, account_id)

    def insert_owner_account_row(
        self,
        session: DatabaseSession,
        email: str,
        password_hash: str,
        password_cipher: str,
        owner_id: int,
    ) -> None:
        session.require_one(
            INSERT_ACCOUNT,
            (
                email,
                password_hash,
                password_cipher,
                ROLE_OWNER,
                owner_id,
                True,
            ),
        )

    def update_owner_login_row(
        self,
        session: DatabaseSession,
        owner_id: int,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Account:
        with replacing_failure(
            MissingDatabaseRowError, lambda: AccountNotFoundError(str(owner_id))
        ):
            row = session.require_one(
                UPDATE_ACCOUNT_LOGIN,
                (email, password_hash, password_cipher, owner_id),
            )
        return stored_account_from_row(row, email).account

    def _insert_account(
        self,
        email: str,
        password_hash: str,
        role: str,
        owner_id: int | None,
        display_name: str,
        password_cipher: str,
    ) -> Account:
        with open_connection(self._settings) as session:
            row = session.require_one(
                INSERT_ACCOUNT,
                (
                    email,
                    password_hash,
                    password_cipher,
                    role,
                    owner_id,
                    True,
                ),
            )
            session.commit()
        return stored_account_from_row(row, display_name).account

    def _fetch_stored_by_email(self, email: str) -> StoredAccount:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_ACCOUNT_BY_EMAIL, (email,))
        if not rows:
            raise AccountNotFoundError(email)
        return self._stored_from_row(rows[0], email)

    def _fetch_stored_by_owner_id(self, owner_id: int) -> StoredAccount:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(SELECT_ACCOUNT_BY_OWNER_ID, (owner_id,))
        if not rows:
            raise AccountNotFoundError(str(owner_id))
        row = rows[0]
        return self._stored_from_row(row, row.text(COLUMN_EMAIL))

    def _fetch_account(self, account_id: int) -> Account:
        with open_connection(self._settings) as session:
            row = session.require_one(SELECT_ACCOUNT_BY_ID, (account_id,))
        return self._stored_from_row(row, row.text(COLUMN_EMAIL)).account

    def _email_is_registered(self, email: str) -> bool:
        with open_connection(self._settings) as session:
            return session.has_matching_row(SELECT_ACCOUNT_EMAIL, (email,))

    def _email_is_registered_elsewhere(self, email: str, account_id: int) -> bool:
        with open_connection(self._settings) as session:
            return session.has_matching_row(
                SELECT_ACCOUNT_EMAIL_FOR_OTHER, (email, account_id)
            )

    def _stored_from_row(self, row: DatabaseRow, email: str) -> StoredAccount:
        return stored_account_from_row(
            row,
            self._display_name(row.optional_integer(COLUMN_OWNER_ID), email),
        )

    def _display_name(self, owner_id: int | None, email: str) -> str:
        if owner_id is None:
            return email
        return self._owners.get_by_id(owner_id).name
