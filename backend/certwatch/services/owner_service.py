"""Owner validation and listing rules."""

from typing import Protocol

from certwatch.domain.owner import Owner
from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerValidationError
from certwatch.services.email_rules import is_valid_email, normalize_email
from certwatch.services.owner_messages import EMPTY_OWNER_NAME, INVALID_OWNER_EMAIL


class OwnerStore(Protocol):
    def list_all(self) -> list[Owner]: ...

    def email_exists(self, email: str) -> bool: ...

    def email_belongs_to_other(self, email: str, owner_id: int) -> bool: ...

    def get_by_id(self, owner_id: int) -> Owner: ...


class OwnerService:
    def __init__(self, owners: OwnerStore) -> None:
        self._owners = owners

    def validated_new_owner(self, name: str, email: str) -> tuple[str, str]:
        cleaned_name = _require_name(name)
        cleaned_email = _require_email(email)
        if self._owners.email_exists(cleaned_email):
            raise DuplicateOwnerEmailError(cleaned_email)
        return cleaned_name, cleaned_email

    def list_owners(self) -> list[Owner]:
        return self._owners.list_all()

    def validated_owner_update(
        self, owner_id: int, name: str, email: str
    ) -> tuple[str, str]:
        self._owners.get_by_id(owner_id)
        cleaned_name = _require_name(name)
        cleaned_email = _require_email(email)
        if self._owners.email_belongs_to_other(cleaned_email, owner_id):
            raise DuplicateOwnerEmailError(cleaned_email)
        return cleaned_name, cleaned_email


def _require_name(name: str) -> str:
    cleaned_name = name.strip()
    if cleaned_name == "":
        raise OwnerValidationError(EMPTY_OWNER_NAME)
    return cleaned_name


def _require_email(email: str) -> str:
    cleaned_email = normalize_email(email)
    if not is_valid_email(cleaned_email):
        raise OwnerValidationError(INVALID_OWNER_EMAIL)
    return cleaned_email
