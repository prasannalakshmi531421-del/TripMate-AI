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
    try:
        from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
        from psycopg_pool import AsyncConnectionPool

        async with AsyncConnectionPool(
            conninfo=settings.postgres_uri,
            max_size=10,
            open=False,
            kwargs={"autocommit": True, "prepare_threshold": 0},
        ) as pool:
            await pool.open(wait=True, timeout=3.0)
            checkpointer = AsyncPostgresSaver(pool)
            await checkpointer.setup()
            logger.info("Connected to PostgreSQL checkpointer.")
            yield checkpointer
    except Exception as exc:
        logger.warning(
            "PostgreSQL checkpointer unavailable (%s). Falling back to in-memory MemorySaver.",
            exc,
        )
        yield MemorySaver()
