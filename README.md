# TripMate AI — Intelligent Multi-Agent Travel Planning and Recommendation System

TripMate AI is a multi-agent travel planning application built with **FastAPI**, **LangChain**, **LangGraph**, **Groq LLM**, **AviationStack**, **Tavily**, and **PostgreSQL** checkpointing.

## Architecture

A LangGraph **Supervisor** coordinates five specialized agents in sequence, sharing state and persisting conversation threads via PostgreSQL:

1. **Flights Agent** (`app/agents/flights_agent.py`): Queries AviationStack API for flight data and Tavily for route research, summarized by Groq LLM.
2. **Hotels Agent** (`app/agents/hotels_agent.py`): Researches neighborhoods and accommodation tiers matching budget and preferences.
3. **Itinerary Agent** (`app/agents/itinerary_agent.py`): Builds a paced, day-by-day itinerary.
4. **Budget Agent** (`app/agents/budget_agent.py`): Estimates itemized trip costs in USD using flight and hotel context.
5. **Recommendations Agent** (`app/agents/recommendations_agent.py`): Curates local dining, hidden gems, safety tips, and packing advice.

## Project Structure

```text
TRIPMATE AI/
├── app/
│   ├── __init__.py
│   ├── config.py
│   ├── main.py
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── state.py
│   │   ├── supervisor.py
│   │   ├── flights_agent.py
│   │   ├── hotels_agent.py
│   │   ├── itinerary_agent.py
│   │   ├── budget_agent.py
│   │   └── recommendations_agent.py
│   ├── db/
│   │   ├── __init__.py
│   │   └── checkpointer.py
│   ├── graph/
│   │   ├── __init__.py
│   │   └── workflow.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py
│   └── services/
│       ├── __init__.py
│       ├── llm.py
│       ├── aviationstack.py
│       └── tavily_search.py
├── static/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── requirements.txt
└── README.md
```

## Installation & Configuration

1. **Create and activate a virtual environment:**
   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .venv\Scripts\Activate.ps1
   # macOS/Linux:
   source .venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your API keys and PostgreSQL connection string:
   ```bash
   cp .env.example .env
   ```
   Required keys:
   - `GROQ_API_KEY`
   - `AVIATIONSTACK_API_KEY`
   - `TAVILY_API_KEY`
   - `POSTGRES_URI` (e.g., `postgresql://postgres:postgres@localhost:5432/tripmate_ai`)

   > **Note:** If PostgreSQL is unavailable, TripMate AI logs a warning and falls back to an in-memory `MemorySaver` checkpointer.

## Running the Application

Start the FastAPI server with Uvicorn:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Then open your browser at:
- **Web UI:** `http://localhost:8000/`
- **API Docs (Swagger):** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`

## API Endpoints

- `POST /api/plan` — Start or continue a trip planning conversation (accepts optional `thread_id`).
- `GET /api/threads/{thread_id}` — Retrieve persisted messages and agent outputs for a thread.
- `GET /health` — Service health check.
