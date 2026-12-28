"""Account, login secret and issued login token models."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Account:
    id: int
    email: str
    role: str
    owner_id: int | None
    is_active: bool
    display_name: str


@dataclass(frozen=True)
class LoginSecret:
    password_hash: str
    password_cipher: str


@dataclass(frozen=True)
class NewAccount:
    email: str
    secret: LoginSecret
    role: str
    owner_id: int | None
    display_name: str


@dataclass(frozen=True)
class StoredAccount:
    account: Account
    password_hash: str
    password_cipher: str


@dataclass(frozen=True)
class StoredAccessToken:
    id: int
    account_id: int
    token_hash: str
    expires_at: datetime


@dataclass(frozen=True)
class IssuedToken:
    token: str
    expires_at: datetime
    account: Account
