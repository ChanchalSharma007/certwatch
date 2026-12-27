"""Shared password cipher for in-memory auth tests."""

from cryptography.fernet import Fernet

from certwatch.services.password_cipher import PasswordCipher

TEST_SECRET_KEY = Fernet.generate_key().decode("utf-8")


def build_test_password_cipher() -> PasswordCipher:
    return PasswordCipher(TEST_SECRET_KEY)
