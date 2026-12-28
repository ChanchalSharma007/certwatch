"""Login, token issue, token check, and logout."""

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Protocol

from certwatch.clock import Clock
from certwatch.domain.account import (
    Account,
    IssuedToken,
    StoredAccessToken,
    StoredAccount,
)
from certwatch.domain.account_errors import (
    AccessTokenNotFoundError,
    AccountNotFoundError,
)
from certwatch.domain.auth_errors import (
    EmployeeLoginUnavailableError,
    InactiveAccountError,
    InvalidCredentialsError,
    LoginRequiredError,
    TokenExpiredError,
)
from certwatch.domain.roles import ROLE_EMPLOYEE
from certwatch.services.email_rules import normalize_email
from certwatch.services.password_hash import password_matches
from certwatch.services.token_secret import hash_access_token, new_access_token


class AccountLookup(Protocol):
    def get_stored_by_email(self, email: str) -> StoredAccount: ...

    def get_by_id(self, account_id: int) -> Account: ...


class AccessTokenStore(Protocol):
    def add(
        self, account_id: int, token_hash: str, expires_at: datetime
    ) -> StoredAccessToken: ...

    def get_by_hash(self, token_hash: str) -> StoredAccessToken: ...

    def delete_by_hash(self, token_hash: str) -> None: ...


@dataclass(frozen=True)
class AuthServiceDependencies:
    accounts: AccountLookup
    tokens: AccessTokenStore
    clock: Clock
    token_hours: int


class AuthService:
    def __init__(self, dependencies: AuthServiceDependencies) -> None:
        self._accounts = dependencies.accounts
        self._tokens = dependencies.tokens
        self._clock = dependencies.clock
        self._token_hours = dependencies.token_hours

    def login(self, email: str, password: str) -> IssuedToken:
        stored = self._stored_account(email)
        self._require_password(password, stored.password_hash)
        self._require_active_login(stored.account)
        return self._issue_token(stored.account)

    def account_for_token(self, token: str) -> Account:
        if token.strip() == "":
            raise LoginRequiredError()
        stored_token = self._stored_token(token)
        self._require_unexpired(stored_token)
        account = self._accounts.get_by_id(stored_token.account_id)
        self._require_active_login(account)
        return account

    def logout(self, token: str) -> None:
        if token.strip() == "":
            raise LoginRequiredError()
        self._tokens.delete_by_hash(hash_access_token(token))

    def _stored_account(self, email: str) -> StoredAccount:
        try:
            return self._accounts.get_stored_by_email(normalize_email(email))
        except AccountNotFoundError as error:
            raise InvalidCredentialsError() from error

    def _require_password(self, password: str, stored_hash: str) -> None:
        if password_matches(password, stored_hash):
            return
        raise InvalidCredentialsError()

    def _require_active_login(self, account: Account) -> None:
        if not account.is_active:
            raise InactiveAccountError()
        if account.role == ROLE_EMPLOYEE:
            raise EmployeeLoginUnavailableError()

    def _issue_token(self, account: Account) -> IssuedToken:
        token = new_access_token()
        expires_at = self._clock.now() + timedelta(hours=self._token_hours)
        self._tokens.add(account.id, hash_access_token(token), expires_at)
        return IssuedToken(token=token, expires_at=expires_at, account=account)

    def _stored_token(self, token: str) -> StoredAccessToken:
        try:
            return self._tokens.get_by_hash(hash_access_token(token))
        except AccessTokenNotFoundError as error:
            raise LoginRequiredError() from error

    def _require_unexpired(self, stored_token: StoredAccessToken) -> None:
        if stored_token.expires_at > self._clock.now():
            return
        self._tokens.delete_by_hash(stored_token.token_hash)
        raise TokenExpiredError()
