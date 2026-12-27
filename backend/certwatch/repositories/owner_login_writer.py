"""Write an owner profile and matching login in one transaction."""

from typing import Protocol

from certwatch.config.settings import Settings
from certwatch.db.connection import open_transaction
from certwatch.db.session import DatabaseQueryError, UniqueConstraintError
from certwatch.domain.account_errors import AccountNotFoundError
from certwatch.domain.owner import Owner
from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerNotFoundError
from certwatch.repositories.account_repository import PostgresAccountRepository
from certwatch.repositories.owner_repository import (
    OwnerRepositoryError,
    PostgresOwnerRepository,
)


class OwnerLoginWriter(Protocol):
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

    def update_owner_login(
        self,
        owner_id: int,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        try:
            return self._write_owner_login(
                owner_id, name, email, password_hash, password_cipher
            )
        except UniqueConstraintError as error:
            raise DuplicateOwnerEmailError(email) from error
        except (OwnerNotFoundError, AccountNotFoundError):
            raise
        except DatabaseQueryError as error:
            raise OwnerRepositoryError(
                f"Could not update owner #{owner_id}."
            ) from error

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
