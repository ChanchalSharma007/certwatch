"""Map account rows and stored password hashes."""

from dataclasses import dataclass

from certwatch.db.session import DatabaseRow
from certwatch.domain.account import Account, NewAccount
from certwatch.repositories.account_sql import (
    COLUMN_EMAIL,
    COLUMN_ID,
    COLUMN_IS_ACTIVE,
    COLUMN_OWNER_ID,
    COLUMN_PASSWORD_CIPHER,
    COLUMN_PASSWORD_HASH,
    COLUMN_ROLE,
)


@dataclass(frozen=True)
class StoredAccount:
    account: Account
    password_hash: str
    password_cipher: str


def insert_values(new_account: NewAccount) -> tuple[object, ...]:
    return (
        new_account.email,
        new_account.secret.password_hash,
        new_account.secret.password_cipher,
        new_account.role,
        new_account.owner_id,
        True,
    )


def stored_account_from_row(row: DatabaseRow, display_name: str) -> StoredAccount:
    return StoredAccount(
        account=account_from_row(row, display_name),
        password_hash=row.text(COLUMN_PASSWORD_HASH),
        password_cipher=row.optional_text(COLUMN_PASSWORD_CIPHER),
    )


def account_from_row(row: DatabaseRow, display_name: str) -> Account:
    return Account(
        id=row.integer(COLUMN_ID),
        email=row.text(COLUMN_EMAIL),
        role=row.text(COLUMN_ROLE),
        owner_id=row.optional_integer(COLUMN_OWNER_ID),
        is_active=row.flag(COLUMN_IS_ACTIVE),
        display_name=display_name,
    )
