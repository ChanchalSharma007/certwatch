"""Write an owner profile and matching login in one transaction."""

from typing import Protocol

from certwatch.config.settings import Settings
from certwatch.db.connection import open_transaction
from certwatch.db.session import DatabaseSession, UniqueConstraintError
from certwatch.domain.account_errors import DuplicateAccountEmailError
from certwatch.domain.owner import Owner
from certwatch.domain.owner_errors import DuplicateOwnerEmailError
from certwatch.repositories.account_repository import PostgresAccountRepository
from certwatch.repositories.error_translation import (
    replacing_failure,
    translating_database_errors,
)
from certwatch.repositories.owner_repository import (
    OwnerRepositoryError,
    PostgresOwnerRepository,
)


class OwnerLoginWriter(Protocol):
    def add_owner_login(
        self,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner: ...

    def update_owner_login(
        self,
        owner_id: int,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner: ...


class PostgresOwnerLoginWriter:
    def __init__(
        self,
        settings: Settings,
        owners: PostgresOwnerRepository,
        accounts: PostgresAccountRepository,
    ) -> None:
        self._settings = settings
        self._owners = owners
        self._accounts = accounts

    def add_owner_login(
        self,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not add owner with email '{email}'."
        ):
            return self._write_new_owner_login(
                name, email, password_hash, password_cipher
            )

    def update_owner_login(
        self,
        owner_id: int,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not update owner #{owner_id}."
        ).replacing(UniqueConstraintError, lambda: DuplicateOwnerEmailError(email)):
            return self._write_owner_login(
                owner_id, name, email, password_hash, password_cipher
            )

    def _write_new_owner_login(
        self,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        with open_transaction(self._settings) as session:
            owner = _insert_owner_or_duplicate(self._owners, session, name, email)
            _insert_account_or_duplicate(
                self._accounts,
                session,
                email,
                password_hash,
                password_cipher,
                owner.id,
            )
            return owner

    def _write_owner_login(
        self,
        owner_id: int,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        with open_transaction(self._settings) as session:
            owner = self._owners.update_row(session, owner_id, name, email)
            self._accounts.update_owner_login_row(
                session, owner_id, email, password_hash, password_cipher
            )
            return owner


def _insert_owner_or_duplicate(
    owners: PostgresOwnerRepository,
    session: DatabaseSession,
    name: str,
    email: str,
) -> Owner:
    with replacing_failure(
        UniqueConstraintError, lambda: DuplicateOwnerEmailError(email)
    ):
        return owners.insert_row(session, name, email)


def _insert_account_or_duplicate(
    accounts: PostgresAccountRepository,
    session: DatabaseSession,
    email: str,
    password_hash: str,
    password_cipher: str,
    owner_id: int,
) -> None:
    with replacing_failure(
        UniqueConstraintError, lambda: DuplicateAccountEmailError(email)
    ):
        accounts.insert_owner_account_row(
            session, email, password_hash, password_cipher, owner_id
        )
