"""Keep an owner profile and login in step."""

from typing import Protocol

from certwatch.domain.account import LoginSecret
from certwatch.domain.owner import Owner, OwnerLogin


class OwnerRules(Protocol):
    def validated_new_owner(self, name: str, email: str) -> tuple[str, str]: ...

    def validated_owner_update(
        self, owner_id: int, name: str, email: str
    ) -> tuple[str, str]: ...


class OwnerCredentials(Protocol):
    def new_owner_login_secret(self, email: str, password: str) -> LoginSecret: ...

    def updated_owner_login_secret(
        self, owner_id: int, email: str, password: str
    ) -> LoginSecret: ...


class OwnerLoginWriter(Protocol):
    def add_owner_login(self, login: OwnerLogin) -> Owner: ...

    def update_owner_login(self, owner_id: int, login: OwnerLogin) -> Owner: ...


class OwnerLoginService:
    def __init__(
        self,
        owners: OwnerRules,
        credentials: OwnerCredentials,
        writer: OwnerLoginWriter,
    ) -> None:
        self._owners = owners
        self._credentials = credentials
        self._writer = writer

    def add_owner(self, name: str, email: str, password: str) -> Owner:
        cleaned_name, cleaned_email = self._owners.validated_new_owner(name, email)
        secret = self._credentials.new_owner_login_secret(cleaned_email, password)
        return self._writer.add_owner_login(
            OwnerLogin(name=cleaned_name, email=cleaned_email, secret=secret)
        )

    def update_owner(
        self, owner_id: int, name: str, email: str, password: str
    ) -> Owner:
        cleaned_name, cleaned_email = self._owners.validated_owner_update(
            owner_id, name, email
        )
        secret = self._credentials.updated_owner_login_secret(
            owner_id, cleaned_email, password
        )
        return self._writer.update_owner_login(
            owner_id,
            OwnerLogin(name=cleaned_name, email=cleaned_email, secret=secret),
        )
