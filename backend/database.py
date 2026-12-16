"""
ClassDB — Database Connection Pool
Provides a shared PostgreSQL connection pool for all services.
Uses psycopg (v3) with connection pooling.
"""

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from backend.config import get_settings

_pool: ConnectionPool | None = None


def get_pool() -> ConnectionPool:
    """Returns a cached connection pool (created once, reused for all requests)."""
    global _pool
    if _pool is None:
        settings = get_settings()
        _pool = ConnectionPool(
            conninfo=settings.database_url,
            min_size=1,
            # 2 gunicorn workers x 5 = 10 connections max, well inside the
            # default Postgres limit of 100 on a small instance.
            max_size=5,
            kwargs={"row_factory": dict_row},
        )
    return _pool


def get_db():
    """
    Returns a connection context manager from the pool.

    Usage:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))
                row = cur.fetchone()
    """
    return get_pool().connection()
