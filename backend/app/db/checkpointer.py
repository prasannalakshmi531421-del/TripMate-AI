import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator
from langgraph.checkpoint.memory import MemorySaver
from app.config import get_settings

logger = logging.getLogger(__name__)


@asynccontextmanager
async def get_checkpointer() -> AsyncIterator[object]:
    """Yield an AsyncPostgresSaver backed by psycopg_pool, or MemorySaver fallback."""
    settings = get_settings()

    if not settings.postgres_uri or not settings.postgres_uri.strip():
        logger.info(
            "DATABASE_URL/POSTGRES_URI is not configured. Using in-memory MemorySaver; "
            "workflow checkpoints will not persist across restarts."
        )
        yield MemorySaver()
        return

    pool = None
    try:
        from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
        from psycopg_pool import AsyncConnectionPool

        conninfo = settings.postgres_uri.strip()
        if conninfo.startswith("postgres://"):
            conninfo = "postgresql://" + conninfo[len("postgres://"):]

        pool = AsyncConnectionPool(
            conninfo=conninfo,
            min_size=1,
            max_size=10,
            open=False,
            kwargs={"autocommit": True, "prepare_threshold": 0},
        )
        await pool.open(wait=True, timeout=10.0)
        checkpointer = AsyncPostgresSaver(pool)
        await checkpointer.setup()
    except Exception as exc:
        if pool is not None:
            await pool.close()
        logger.warning(
            "PostgreSQL checkpointer unavailable (%s). Falling back to in-memory MemorySaver; "
            "workflow checkpoints will not persist across restarts.",
            type(exc).__name__,
        )
        yield MemorySaver()
        return

    logger.info("Connected to PostgreSQL checkpointer.")
    try:
        yield checkpointer
    finally:
        await pool.close()
