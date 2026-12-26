"""Process-wide PostgreSQL connection pool."""

import psycopg
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool, PoolTimeout

POOL_MIN_SIZE = 1
POOL_MAX_SIZE = 10
POOL_TIMEOUT_SECONDS = 30.0

_pools: dict[str, ConnectionPool] = {}


def pooled_connection(connection_uri: str) -> psycopg.Connection:
    return _pool_for(connection_uri).getconn(timeout=POOL_TIMEOUT_SECONDS)


def release_connection(connection_uri: str, connection: psycopg.Connection) -> None:
    _pool_for(connection_uri).putconn(connection)


def pool_timeout_error() -> type[PoolTimeout]:
    return PoolTimeout


def _pool_for(connection_uri: str) -> ConnectionPool:
    pool = _pools.get(connection_uri)
    if pool is None:
        pool = _open_pool(connection_uri)
        _pools[connection_uri] = pool
    return pool


def _open_pool(connection_uri: str) -> ConnectionPool:
    return ConnectionPool(
        conninfo=connection_uri,
        min_size=POOL_MIN_SIZE,
        max_size=POOL_MAX_SIZE,
        kwargs={"row_factory": dict_row},
        timeout=POOL_TIMEOUT_SECONDS,
        open=True,
    )
