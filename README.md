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

Copy `.env.example` to `backend/.env` for local development and set:
- `GROQ_API_KEY`
- `AVIATIONSTACK_API_KEY` to enable live flight lookup
- `TAVILY_API_KEY` to enable web research

For Render, configure environment variables in the backend web service's **Environment** settings. The local `backend/.env` file is ignored by Git and is not deployed. Set `GROQ_API_KEY` for AI workflows, and set `AVIATIONSTACK_API_KEY` and `TAVILY_API_KEY` to enable live flight data and web research.

PostgreSQL is optional. To persist LangGraph checkpoints across restarts and instances, create a Render PostgreSQL database and link its internal connection URL to the backend service as `DATABASE_URL`. The backend also accepts the legacy `POSTGRES_URI` name. Do not copy a local or example URL into Render; use the URL supplied by the database service. If neither variable is set, or the database is unavailable, the application uses in-memory checkpoints, which are lost on restart and are not shared across instances. Trip summaries and profiles are separately stored in local JSON files and are also ephemeral on Render.

Set `CORS_ORIGINS` on Render to the comma-separated origin(s) of your deployed Vercel frontend, such as `https://your-project.vercel.app`. Include any custom domain or Vercel preview origin that should call this backend.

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

For the Vercel deployment, set `VITE_API_URL` to `https://tripmate-ai-hj9k.onrender.com` before building. This is also the production fallback in the frontend; local Vite uses its `/api` and `/health` proxy when the variable is unset.
