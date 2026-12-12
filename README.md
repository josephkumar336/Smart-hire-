# SmartHire

SmartHire is a multi-tenant hiring workspace built with React, FastAPI, SQLModel, and PostgreSQL/SQLite.
It supports organization sign-in, jobs, candidate profiles, applications with explainable skill-match
scores, pipeline-stage updates, and interview scheduling.

## Run locally

### API

From the project root:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn smarthire_api.main:app --reload
```

The API and interactive OpenAPI docs are at `http://127.0.0.1:8000` and
`http://127.0.0.1:8000/docs`. The default local database is `smarthire.db` (SQLite).

### Frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Create an organization account to persist real data, or choose
**Explore demo workspace** to preview the UI. Demo mode is read-only.

## PostgreSQL with Docker Compose

```powershell
docker compose up --build
```

This starts the API and PostgreSQL. Run the Vite frontend separately as above; its local API default
is `http://127.0.0.1:8000`.

## Tests and production build

```powershell
python -m pytest tests -v
Set-Location frontend
npm ci
npm run build
```

## API capabilities

- `POST /auth/register`, `POST /auth/login`, `GET /users/me`
- `GET|POST /jobs`
- `GET|POST /candidates`
- `GET|POST /applications`, `PATCH /applications/{id}`
- `GET|POST /interviews`
- `GET /dashboard`

All hiring data is scoped to the authenticated organization. Match scores are currently a transparent,
rule-based skill overlap prototype—not an LLM or validated hiring recommendation.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the Vercel + Render setup, environment variables, and rollout
notes. The repository includes a Render blueprint and Vercel SPA routing configuration.
