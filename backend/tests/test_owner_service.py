"""Checks for owner validation and list rules."""

import pytest

from certwatch.domain.owner_errors import DuplicateOwnerEmailError, OwnerValidationError
from certwatch.services.owner_service import OwnerService
from tests.owner_fakes import InMemoryOwnerRepository

ALICE_NAME = "Alice Platform"
ALICE_EMAIL = "alice@example.com"
BOB_NAME = "Bob Security"
BOB_EMAIL = "bob@example.com"


def test_new_owner_name_is_trimmed() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    name, _ = service.require_new_owner(f"  {ALICE_NAME}  ", ALICE_EMAIL)

    assert name == ALICE_NAME


def test_new_owner_email_is_normalized() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    _, email = service.require_new_owner(ALICE_NAME, "Alice@Example.COM")

    assert email == ALICE_EMAIL


def test_new_owner_rejects_empty_name() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    with pytest.raises(OwnerValidationError, match="name"):
        service.require_new_owner("   ", ALICE_EMAIL)


def test_new_owner_rejects_invalid_email() -> None:
    service = OwnerService(InMemoryOwnerRepository())

    with pytest.raises(OwnerValidationError, match="email"):
        service.require_new_owner(ALICE_NAME, "not-an-email")


def test_new_owner_rejects_duplicate_email() -> None:
    owners = InMemoryOwnerRepository()
    owners.add(ALICE_NAME, ALICE_EMAIL)
    service = OwnerService(owners)

    with pytest.raises(DuplicateOwnerEmailError, match=ALICE_EMAIL):
        service.require_new_owner("Alice Again", "ALICE@example.com")


def test_list_owners_returns_saved_owners() -> None:
    owners = InMemoryOwnerRepository()
    owners.add(ALICE_NAME, ALICE_EMAIL)
    owners.add(BOB_NAME, BOB_EMAIL)
    service = OwnerService(owners)

    listed_owners = service.list_owners()

    assert [owner.email for owner in listed_owners] == [ALICE_EMAIL, BOB_EMAIL]


def test_owner_update_returns_cleaned_name_and_email() -> None:
    owners = InMemoryOwnerRepository()
    owner = owners.add(ALICE_NAME, ALICE_EMAIL)
    service = OwnerService(owners)

    cleaned = service.require_owner_update(
        owner.id, "  Alice Renewals  ", "Alice.Renewals@example.com"
    )

    assert cleaned == ("Alice Renewals", "alice.renewals@example.com")


def test_owner_update_rejects_another_owners_email() -> None:
    owners = InMemoryOwnerRepository()
    owner = owners.add(ALICE_NAME, ALICE_EMAIL)
    owners.add(BOB_NAME, BOB_EMAIL)
    service = OwnerService(owners)

    with pytest.raises(DuplicateOwnerEmailError, match=BOB_EMAIL):
        service.require_owner_update(owner.id, ALICE_NAME, BOB_EMAIL)
