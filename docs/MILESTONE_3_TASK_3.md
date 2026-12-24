# Milestone 3 — Task 3: External Services and PostgreSQL Persistence

## 1. AviationStack Integration (`backend/app/services/aviationstack.py`)

- Reads `AVIATIONSTACK_API_KEY` and `AVIATIONSTACK_BASE_URL` from `Settings`.
- Queries `/flights` with `access_key`, `limit`, and `dep_iata`/`arr_iata` (for 3-letter IATA codes).
- Returns `{"source": "aviationstack", "flights": [...], "error": None}` or structured error without fabricating flights.

## 2. Tavily Integration (`backend/app/services/tavily_search.py`)

- Reads `TAVILY_API_KEY` from `Settings`.
- Runs `TavilyClient.search(...)` via `asyncio.to_thread` and returns `results` (`title`, `url`, `content`) or `error`.

## 3. PostgreSQL & `AsyncPostgresSaver` (`backend/app/db/checkpointer.py`)

- Reads `DATABASE_URL` (aliased to `postgres_uri` in `backend/app/config.py`).
- Normalizes `postgres://` to `postgresql://`, opens `AsyncConnectionPool` (`timeout=10.0`, `autocommit=True`, `prepare_threshold=0`), and initializes `AsyncPostgresSaver(pool)` with `await checkpointer.setup()`.
- Falls back to `MemorySaver()` with a warning if `DATABASE_URL` is unset or unreachable.
- **Render `127.0.0.1:5432` Investigation**: Occurs when `DATABASE_URL` is unset/empty or points to `localhost` instead of the Render PostgreSQL connection URL.

## 4. Thread ID & Session Continuation (`backend/app/main.py`)

- `/api/plan` assigns `thread_id = request.thread_id or str(uuid.uuid4())` and invokes `app.state.graph.ainvoke(initial_state, config={"configurable": {"thread_id": thread_id}})`, enabling session continuation by passing an existing `thread_id`.
