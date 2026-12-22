# TripMate AI — Intelligent Multi-Agent Travel Planning and Recommendation System

TripMate AI is a full-stack multi-agent travel planning application built with **FastAPI**, **React (Vite + Tailwind CSS)**, **LangChain**, **LangGraph**, **Groq LLM**, **AviationStack**, **Tavily**, and **PostgreSQL** checkpointing.

## Project Structure

```text
TRIPMATE AI/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI entrypoint & REST endpoints
│   │   ├── config.py                # Environment configuration
│   │   ├── agents/                  # Supervisor + 5 specialized agents
│   │   ├── db/checkpointer.py       # PostgreSQL AsyncPostgresSaver (+ MemorySaver fallback)
│   │   ├── graph/workflow.py        # LangGraph StateGraph orchestration
│   │   ├── models/schemas.py        # Pydantic request/response models
│   │   └── services/                # Groq LLM, AviationStack, Tavily integrations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api.js                   # Backend REST client
│   │   ├── App.jsx                  # Root app with navigation & state
│   │   ├── components/Navbar.jsx    # Responsive navbar + API status
│   │   └── pages/                   # LandingPage, PlannerPage, HistoryPage
│   ├── package.json
│   └── vite.config.js               # Dev proxy to FastAPI (:8000)
├── .env.example
├── .gitignore
└── README.md
```

## Running the Full-Stack Application

### 1. Backend (FastAPI + LangGraph)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `.env.example` to `.env` in `backend/` (or project root) and set:
- `GROQ_API_KEY`
- `AVIATIONSTACK_API_KEY`
- `TAVILY_API_KEY`
- `POSTGRES_URI` (e.g., `postgresql://postgres:postgres@localhost:5432/tripmate_ai`)

Start the backend server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend (React + Vite + Tailwind CSS)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (Vite proxies `/api` and `/health` to `http://localhost:8000`).

For production, `npm run build` outputs to `frontend/dist`, which FastAPI serves automatically at `http://localhost:8000/`.
