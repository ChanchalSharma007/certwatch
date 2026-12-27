"""Checks for owner password encryption."""

import pytest

from certwatch.services.password_cipher import (
    InvalidSecretKeyError,
    PasswordCipher,
    PasswordCipherError,
)
from tests.auth_cipher import TEST_SECRET_KEY

PASSWORD = "owner-pass"
OTHER_PASSWORD = "other-pass"


def test_encrypt_does_not_store_the_plain_password() -> None:
    cipher = PasswordCipher(TEST_SECRET_KEY)

    encrypted = cipher.encrypt(PASSWORD)

    assert encrypted != PASSWORD


def test_decrypt_returns_the_original_password() -> None:
    cipher = PasswordCipher(TEST_SECRET_KEY)
    encrypted = cipher.encrypt(PASSWORD)

    assert cipher.decrypt(encrypted) == PASSWORD


def test_decrypt_rejects_a_password_from_another_key() -> None:
    cipher = PasswordCipher(TEST_SECRET_KEY)
    other_cipher = PasswordCipher(_other_secret_key())
    encrypted = other_cipher.encrypt(OTHER_PASSWORD)

    with pytest.raises(PasswordCipherError):
        cipher.decrypt(encrypted)


def test_password_cipher_rejects_an_invalid_secret_key() -> None:
    with pytest.raises(InvalidSecretKeyError):
        PasswordCipher("not-a-fernet-key")


def _other_secret_key() -> str:
    from cryptography.fernet import Fernet

    return Fernet.generate_key().decode("utf-8")
