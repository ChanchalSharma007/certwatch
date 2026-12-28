"""Checks for shared email rules."""

from certwatch.services.email_rules import is_valid_email, normalize_email
from tests.auth_fakes import TEST_ADMIN_EMAIL


def test_normalize_email_trims_and_lowercases() -> None:
    padded_email = f"  {TEST_ADMIN_EMAIL.upper()}  "

    assert normalize_email(padded_email) == TEST_ADMIN_EMAIL


def test_is_valid_email_accepts_a_full_address() -> None:
    assert is_valid_email(TEST_ADMIN_EMAIL)


def test_is_valid_email_rejects_an_address_without_a_domain() -> None:
    assert not is_valid_email("admin@")
