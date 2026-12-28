"""Prepare owner login secrets and create the admin account."""

from typing import Protocol

from certwatch.domain.account import Account, LoginSecret, NewAccount, StoredAccount
from certwatch.domain.account_errors import (
    AccountNotFoundError,
    DuplicateAccountEmailError,
)
from certwatch.domain.auth_errors import AccountValidationError
from certwatch.domain.roles import ROLE_ADMIN
from certwatch.services.auth_messages import (
    EMPTY_PASSWORD,
    INVALID_ACCOUNT_EMAIL,
    MINIMUM_PASSWORD_LENGTH,
    SHORT_PASSWORD,
)
from certwatch.services.email_rules import is_valid_email, normalize_email
from certwatch.services.password_cipher import PasswordCipher
from certwatch.services.password_hash import hash_password


class AccountStore(Protocol):
    def add(self, new_account: NewAccount) -> Account: ...

    def get_stored_by_owner_id(self, owner_id: int) -> StoredAccount: ...

    def email_exists(self, email: str) -> bool: ...

    def email_belongs_to_other(self, email: str, account_id: int) -> bool: ...


class CredentialService:
    def __init__(self, accounts: AccountStore, password_cipher: PasswordCipher) -> None:
        self._accounts = accounts
        self._password_cipher = password_cipher

    def new_owner_login_secret(self, email: str, password: str) -> LoginSecret:
        cleaned_password = _require_password_text(password)
        if self._accounts.email_exists(email):
            raise DuplicateAccountEmailError(email)
        return self._copyable_secret(cleaned_password)

    def updated_owner_login_secret(
        self, owner_id: int, email: str, password: str
    ) -> LoginSecret:
        stored = self._accounts.get_stored_by_owner_id(owner_id)
        self._require_available_email(email, stored.account.id)
        return self._login_secret(stored, password)

    def copyable_password_for_owner(self, owner_id: int) -> str:
        try:
            stored = self._accounts.get_stored_by_owner_id(owner_id)
        except AccountNotFoundError:
            return ""
        if stored.password_cipher == "":
            return ""
        return self._password_cipher.decrypt(stored.password_cipher)

    def ensure_admin_account(
        self, email: str, password: str, display_name: str
    ) -> None:
        cleaned_email = _require_account_email(email)
        if self._accounts.email_exists(cleaned_email):
            return
        cleaned_password = _require_password_text(password)
        self._accounts.add(
            NewAccount(
                email=cleaned_email,
                secret=LoginSecret(
                    password_hash=hash_password(cleaned_password),
                    password_cipher="",
                ),
                role=ROLE_ADMIN,
                owner_id=None,
                display_name=display_name,
            )
        )

    def _login_secret(self, stored: StoredAccount, password: str) -> LoginSecret:
        if password.strip() == "":
            return LoginSecret(
                password_hash=stored.password_hash,
                password_cipher=stored.password_cipher,
            )
        return self._copyable_secret(_require_password_text(password))

    def _copyable_secret(self, password: str) -> LoginSecret:
        return LoginSecret(
            password_hash=hash_password(password),
            password_cipher=self._password_cipher.encrypt(password),
        )

    def _require_available_email(self, email: str, account_id: int) -> None:
        if self._accounts.email_belongs_to_other(email, account_id):
            raise DuplicateAccountEmailError(email)


def _require_password_text(password: str) -> str:
    if password.strip() == "":
        raise AccountValidationError(EMPTY_PASSWORD)
    if len(password) < MINIMUM_PASSWORD_LENGTH:
        raise AccountValidationError(SHORT_PASSWORD)
    return password


def _require_account_email(email: str) -> str:
    cleaned_email = normalize_email(email)
    if not is_valid_email(cleaned_email):
        raise AccountValidationError(INVALID_ACCOUNT_EMAIL)
    return cleaned_email
