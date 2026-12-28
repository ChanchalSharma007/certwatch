"""In-memory writer that keeps owner and login writes together."""

from certwatch.domain.owner import Owner
from certwatch.domain.roles import ROLE_OWNER
from tests.auth_fakes import InMemoryAccountRepository
from tests.owner_fakes import InMemoryOwnerRepository


class InMemoryOwnerLoginWriter:
    def __init__(
        self,
        owners: InMemoryOwnerRepository,
        accounts: InMemoryAccountRepository,
    ) -> None:
        self._owners = owners
        self._accounts = accounts

    def add_owner_login(
        self,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        owner = self._owners.add(name, email)
        try:
            self._accounts.add(
                email,
                password_hash,
                ROLE_OWNER,
                owner.id,
                name,
                password_cipher,
            )
        except Exception:
            self._owners.remove(owner.id)
            raise
        return owner

    def update_owner_login(
        self,
        owner_id: int,
        name: str,
        email: str,
        password_hash: str,
        password_cipher: str,
    ) -> Owner:
        previous = self._owners.get_by_id(owner_id)
        updated = self._owners.update(owner_id, name, email)
        try:
            self._accounts.update_owner_login(
                owner_id, email, password_hash, password_cipher
            )
        except Exception:
            self._owners.update(owner_id, previous.name, previous.email)
            raise
        return updated
