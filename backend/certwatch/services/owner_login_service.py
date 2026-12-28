"""Keep an owner profile and login in step."""

from certwatch.domain.owner import Owner
from certwatch.repositories.owner_login_writer import OwnerLoginWriter
from certwatch.services.auth_service import AuthService
from certwatch.services.owner_service import OwnerService


class OwnerLoginService:
    def __init__(
        self,
        owners: OwnerService,
        auth: AuthService,
        writer: OwnerLoginWriter,
    ) -> None:
        self._owners = owners
        self._auth = auth
        self._writer = writer

    def add_owner(self, name: str, email: str, password: str) -> Owner:
        cleaned_name, cleaned_email = self._owners.require_new_owner(name, email)
        password_hash, password_cipher = self._auth.prepared_new_owner_login(
            cleaned_email, password
        )
        return self._writer.add_owner_login(
            cleaned_name, cleaned_email, password_hash, password_cipher
        )

    def update_owner(
        self, owner_id: int, name: str, email: str, password: str
    ) -> Owner:
        cleaned_name, cleaned_email = self._owners.require_owner_update(
            owner_id, name, email
        )
        password_hash, password_cipher = self._auth.prepared_owner_login(
            owner_id, cleaned_email, password
        )
        return self._writer.update_owner_login(
            owner_id,
            cleaned_name,
            cleaned_email,
            password_hash,
            password_cipher,
        )
