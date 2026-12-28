"""Owner domain models."""

from dataclasses import dataclass

from certwatch.domain.account import LoginSecret


@dataclass(frozen=True)
class Owner:
    id: int
    name: str
    email: str


@dataclass(frozen=True)
class OwnerLogin:
    name: str
    email: str
    secret: LoginSecret
