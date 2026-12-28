"""Checks for owner validation and list rules."""

import pytest

from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerValidationError
from certwatch.services.owner_service import OwnerService
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_NAME,
)
from tests.owner_fakes import InMemoryOwnerRepository


def test_new_owner_name_is_trimmed() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    name, _ = service.validated_new_owner(
        f"  {DEFAULT_OWNER_NAME}  ", DEFAULT_OWNER_EMAIL
    )

    assert name == DEFAULT_OWNER_NAME


def test_new_owner_email_is_normalized() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    _, email = service.validated_new_owner(DEFAULT_OWNER_NAME, "Alice@Example.COM")

    assert email == DEFAULT_OWNER_EMAIL


def test_new_owner_rejects_empty_name() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    with pytest.raises(OwnerValidationError, match="name"):
        service.validated_new_owner("   ", DEFAULT_OWNER_EMAIL)


def test_new_owner_rejects_invalid_email() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    with pytest.raises(OwnerValidationError, match="email"):
        service.validated_new_owner(DEFAULT_OWNER_NAME, "not-an-email")


def test_new_owner_rejects_duplicate_email() -> None:
    owners = InMemoryOwnerRepository()
    owners.add(DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    service = OwnerService(owners)

    with pytest.raises(DuplicateOwnerEmailError, match=DEFAULT_OWNER_EMAIL):
        service.validated_new_owner("Alice Again", "ALICE@example.com")


def test_list_owners_returns_saved_owners() -> None:
    owners = InMemoryOwnerRepository()
    owners.add(DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    owners.add(SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    service = OwnerService(owners)

    listed_owners = service.list_owners()

    assert [owner.email for owner in listed_owners] == [
        DEFAULT_OWNER_EMAIL,
        SECOND_OWNER_EMAIL,
    ]


def test_owner_update_returns_cleaned_name_and_email() -> None:
    owners = InMemoryOwnerRepository()
    owner = owners.add(DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    service = OwnerService(owners)

    cleaned = service.validated_owner_update(
        owner.id, "  Alice Renewals  ", "Alice.Renewals@example.com"
    )

    assert cleaned == ("Alice Renewals", "alice.renewals@example.com")


def test_owner_update_rejects_another_owners_email() -> None:
    owners = InMemoryOwnerRepository()
    owner = owners.add(DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    owners.add(SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    service = OwnerService(owners)

    with pytest.raises(DuplicateOwnerEmailError, match=SECOND_OWNER_EMAIL):
        service.validated_owner_update(owner.id, DEFAULT_OWNER_NAME, SECOND_OWNER_EMAIL)
