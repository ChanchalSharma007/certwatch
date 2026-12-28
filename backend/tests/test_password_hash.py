"""Checks for password hashing."""

import pytest

from certwatch.services.password_hash import (
    HASH_SEPARATOR,
    PASSWORD_HASH_PREFIX,
    hash_password,
    password_matches,
)

PASSWORD = "owner-pass"
OTHER_PASSWORD = "other-pass"
MALFORMED_HASHES = [
    "not-a-hash",
    HASH_SEPARATOR.join(("other_scheme", "1000", "salt", "digest")),
    HASH_SEPARATOR.join((PASSWORD_HASH_PREFIX, "many", "salt", "digest")),
]


def test_hash_password_does_not_store_the_plain_password() -> None:
    stored_hash = hash_password(PASSWORD)

    assert stored_hash != PASSWORD
    assert PASSWORD not in stored_hash


def test_password_matches_accepts_the_original_password() -> None:
    stored_hash = hash_password(PASSWORD)

    assert password_matches(PASSWORD, stored_hash) is True


def test_password_matches_rejects_a_different_password() -> None:
    stored_hash = hash_password(PASSWORD)

    assert password_matches(OTHER_PASSWORD, stored_hash) is False


@pytest.mark.parametrize("stored_hash", MALFORMED_HASHES)
def test_password_matches_rejects_a_malformed_hash(stored_hash: str) -> None:
    assert password_matches(PASSWORD, stored_hash) is False
