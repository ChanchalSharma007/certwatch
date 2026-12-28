"""Shared owner test data."""

from certwatch.domain.owner import Owner

DEFAULT_OWNER_ID = 1
DEFAULT_OWNER_NAME = "Alice Platform"
DEFAULT_OWNER_EMAIL = "alice@example.com"
SECOND_OWNER_ID = 2
SECOND_OWNER_NAME = "Bob Security"
SECOND_OWNER_EMAIL = "bob@example.com"
MISSING_OWNER_ID = 7

DEFAULT_OWNER = Owner(
    id=DEFAULT_OWNER_ID, name=DEFAULT_OWNER_NAME, email=DEFAULT_OWNER_EMAIL
)
SECOND_OWNER = Owner(
    id=SECOND_OWNER_ID, name=SECOND_OWNER_NAME, email=SECOND_OWNER_EMAIL
)
