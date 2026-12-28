"""PostgreSQL connection boundary."""

from collections.abc import Iterator
from contextlib import contextmanager
from urllib.parse import quote

import psycopg
from psycopg_pool import PoolTimeout

from certwatch.config.settings import Settings
from certwatch.db.connection_messages import (
    CONNECTION_FAILED_MESSAGE,
    PING_NO_ROW_MESSAGE,
    URI_SAFE_CHARACTERS,
)
from certwatch.db.connection_pool import pooled_connection, release_connection
from certwatch.db.connection_sql import (
    DATABASE_NAME_COLUMN,
    DATABASE_USER_COLUMN,
    PING_QUERY,
)
from certwatch.db.session import (
    DatabaseRow,
    DatabaseSession,
    MissingDatabaseRowError,
)
from certwatch.errors import CertWatchError


class DatabaseConnectionError(CertWatchError):
    """Raised when the application cannot connect to PostgreSQL."""


def build_connection_uri(settings: Settings) -> str:
    user = quote(settings.db_user, safe=URI_SAFE_CHARACTERS)
    password = quote(settings.db_password, safe=URI_SAFE_CHARACTERS)
    database_name = quote(settings.db_name, safe=URI_SAFE_CHARACTERS)
    return (
        f"postgresql://{user}:{password}"
        f"@{settings.db_host}:{settings.db_port}/{database_name}"
    )


@contextmanager
def open_connection(settings: Settings) -> Iterator[DatabaseSession]:
    connection_uri = build_connection_uri(settings)
    connection = _borrow_connection(settings, connection_uri)
    session = DatabaseSession(connection)
    try:
        yield session
    finally:
        try:
            session.rollback()
        finally:
            release_connection(connection_uri, connection)


@contextmanager
def open_transaction(settings: Settings) -> Iterator[DatabaseSession]:
    with open_connection(settings) as session:
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise


def ping_database(settings: Settings) -> str:
    try:
        return _ping_connected_database(settings)
    except MissingDatabaseRowError as error:
        raise DatabaseConnectionError(PING_NO_ROW_MESSAGE) from error


def _ping_connected_database(settings: Settings) -> str:
    with open_connection(settings) as session:
        return _connected_as(session.require_one(PING_QUERY))


def _borrow_connection(settings: Settings, connection_uri: str) -> psycopg.Connection:
    try:
        return pooled_connection(connection_uri)
    except (psycopg.Error, PoolTimeout) as error:
        raise DatabaseConnectionError(
            CONNECTION_FAILED_MESSAGE.format(
                db_name=settings.db_name,
                db_host=settings.db_host,
                db_port=settings.db_port,
            )
        ) from error


def _connected_as(row: DatabaseRow) -> str:
    database_name = row.text(DATABASE_NAME_COLUMN)
    database_user = row.text(DATABASE_USER_COLUMN)
    return f"{database_name} as {database_user}"
