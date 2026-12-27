"""SQL and column names for account persistence."""

from certwatch.db.schema.tables.accounts import ACCOUNTS_TABLE

ACCOUNT_COLUMNS = (
    "id, email, password_hash, password_cipher, role, owner_id, is_active"
)
INSERT_ACCOUNT = (
    f"INSERT INTO {ACCOUNTS_TABLE} "
    f"(email, password_hash, password_cipher, role, owner_id, is_active) "
    f"VALUES (%s, %s, %s, %s, %s, %s) RETURNING {ACCOUNT_COLUMNS}"
)
SELECT_ACCOUNT_BY_EMAIL = (
    f"SELECT {ACCOUNT_COLUMNS} FROM {ACCOUNTS_TABLE} WHERE email = %s"
)
SELECT_ACCOUNT_BY_ID = (
    f"SELECT {ACCOUNT_COLUMNS} FROM {ACCOUNTS_TABLE} WHERE id = %s"
)
SELECT_ACCOUNT_BY_OWNER_ID = (
    f"SELECT {ACCOUNT_COLUMNS} FROM {ACCOUNTS_TABLE} WHERE owner_id = %s"
)
SELECT_ACCOUNT_EMAIL = f"SELECT 1 FROM {ACCOUNTS_TABLE} WHERE email = %s"
SELECT_ACCOUNT_EMAIL_FOR_OTHER = (
    f"SELECT 1 FROM {ACCOUNTS_TABLE} WHERE email = %s AND id <> %s"
)
UPDATE_ACCOUNT_LOGIN = (
    f"UPDATE {ACCOUNTS_TABLE} "
    f"SET email = %s, password_hash = %s, password_cipher = %s "
    f"WHERE owner_id = %s RETURNING {ACCOUNT_COLUMNS}"
)

COLUMN_ID = "id"
COLUMN_EMAIL = "email"
COLUMN_PASSWORD_HASH = "password_hash"
COLUMN_PASSWORD_CIPHER = "password_cipher"
COLUMN_ROLE = "role"
COLUMN_OWNER_ID = "owner_id"
COLUMN_IS_ACTIVE = "is_active"
