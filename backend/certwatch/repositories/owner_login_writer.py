"""Write an owner profile and matching login in one transaction."""

from typing import Protocol

from certwatch.config.settings import Settings
from certwatch.db.connection import open_transaction
from certwatch.db.session import DatabaseSession, UniqueConstraintError
from certwatch.domain.account_errors import DuplicateAccountEmailError
from certwatch.domain.owner import Owner, OwnerLogin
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
    def add_owner_login(self, login: OwnerLogin) -> Owner: ...

    def update_owner_login(self, owner_id: int, login: OwnerLogin) -> Owner: ...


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

    def add_owner_login(self, login: OwnerLogin) -> Owner:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not add owner with email '{login.email}'."
        ):
            return self._write_new_owner_login(login)

    def update_owner_login(self, owner_id: int, login: OwnerLogin) -> Owner:
        with translating_database_errors(
            OwnerRepositoryError, f"Could not update owner #{owner_id}."
        ).replacing(
            UniqueConstraintError, lambda: DuplicateOwnerEmailError(login.email)
        ):
            return self._write_owner_login(owner_id, login)

    def _write_new_owner_login(self, login: OwnerLogin) -> Owner:
        with open_transaction(self._settings) as session:
            owner = self._insert_owner_or_duplicate(session, login)
            self._insert_account_or_duplicate(session, owner.id, login)
            return owner

    def _write_owner_login(self, owner_id: int, login: OwnerLogin) -> Owner:
        with open_transaction(self._settings) as session:
            owner = self._owners.update_row(session, owner_id, login)
            self._accounts.update_owner_login_row(session, owner_id, login)
            return owner

    def _insert_owner_or_duplicate(
        self, session: DatabaseSession, login: OwnerLogin
    ) -> Owner:
        with replacing_failure(
            UniqueConstraintError, lambda: DuplicateOwnerEmailError(login.email)
        ):
            return self._owners.insert_row(session, login.name, login.email)

    def _insert_account_or_duplicate(
        self, session: DatabaseSession, owner_id: int, login: OwnerLogin
    ) -> None:
        with replacing_failure(
            UniqueConstraintError, lambda: DuplicateAccountEmailError(login.email)
        ):
            self._accounts.insert_owner_account_row(session, owner_id, login)
