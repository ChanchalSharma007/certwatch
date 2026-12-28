"""In-memory writer that keeps owner and login writes together."""

from certwatch.domain.account import NewAccount
from certwatch.domain.owner import Owner, OwnerLogin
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

    def add_owner_login(self, login: OwnerLogin) -> Owner:
        owner = self._owners.add(login.name, login.email)
        try:
            self._accounts.add(
                NewAccount(
                    email=login.email,
                    secret=login.secret,
                    role=ROLE_OWNER,
                    owner_id=owner.id,
                    display_name=login.name,
                )
            )
        except Exception:
            self._owners.remove(owner.id)
            raise
        return owner

    def update_owner_login(self, owner_id: int, login: OwnerLogin) -> Owner:
        previous = self._owners.get_by_id(owner_id)
        updated = self._owners.update(owner_id, login.name, login.email)
        try:
            self._accounts.update_owner_login(owner_id, login)
        except Exception:
            self._owners.update(owner_id, previous.name, previous.email)
            raise
        return updated
