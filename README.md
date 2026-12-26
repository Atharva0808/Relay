# Relay

A self-hosted LLM gateway built with FastAPI, Next.js, and PostgreSQL. Relay sits between your application and model providers to handle semantic caching, complexity-based routing, automatic provider failover, and per-user request telemetry.

## Request Flow

```text
Client (Next.js Dashboard / API)
  │  POST /v1/chat/completions  (Header: X-User-Email)
  ▼
FastAPI Gateway
  ├── 1. AuthZ Check        -> Validates user header
  ├── 2. Semantic Cache     -> Cosine similarity lookup (returns immediately on HIT)
  ├── 3. Complexity Router  -> Classifies prompt (simple vs. complex) and picks model chain
  ├── 4. Provider Failover  -> Calls primary model; falls back on 429 / 5xx / timeout
  └── 5. Audit Logging      -> Persists prompt, answer, latency, and flags to PostgreSQL
```

## Core Features

- **Semantic Caching:** Matches incoming prompts by vector similarity rather than exact string matching, cutting redundant provider calls and latency. Supports per-request cache bypass (`bypass_cache: true`).
- **Complexity Routing:** Evaluates prompt intent and length to route lightweight queries to faster models and technical/coding tasks to larger ones.
- **Automatic Fallback:** Catches rate limits, timeouts, and upstream failures mid-request and retries against backup providers in the configured chain.
- **Authentication & Data Isolation:** Supports Email/Password (bcrypt-hashed in PostgreSQL) alongside Google and GitHub OAuth via NextAuth.js. Metrics and request logs are isolated per user.
- **Telemetry Dashboard:** Tracks total requests, cache hit rate, fallback count, average latency, and recent request logs backed by PostgreSQL.

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, bcrypt, Pydantic
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, NextAuth.js (v5)

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service and PostgreSQL connection check |
| `POST` | `/auth/signup` | Register a new user (bcrypt password hashing) |
| `POST` | `/auth/login` | Verify user credentials |
| `POST` | `/v1/chat/completions` | Route prompt through cache, router, and fallback chain |
| `GET` | `/stats` | Per-user aggregated metrics (hit rate, latency, fallbacks) |
| `GET` | `/logs` | Per-user recent request logs from PostgreSQL |

## Local Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\Activate.ps1
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/relay_db
GROQ_API_KEY=your_groq_key
GEMINI_API_KEY=your_gemini_key
```

Run the FastAPI server:
```bash
uvicorn app.main:app --reload
```

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
AUTH_SECRET=your_random_32_byte_hex
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret
```

Run the Next.js dev server:
```bash
npm run dev
```

Open `http://localhost:3000`. FastAPI interactive docs are available at `http://127.0.0.1:8000/docs`.