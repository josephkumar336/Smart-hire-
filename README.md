# SmartHire AI

SmartHire is an AI-assisted recruitment platform for agencies and hiring teams.
This repository currently implements the project foundation and authentication module.

Module 1 provides organization-aware registration, login, JWT authentication,
roles, and basic team membership management.

## Project structure

```text
smarthire_ai/
  smarthire_api/       FastAPI backend
  frontend/            React dashboard
  tests/               Backend API tests
  requirements.txt     Backend dependencies
  .env.example         Environment template
  docker-compose.yml   Local full-stack services
```

## Start the backend

From the repository root:

```powershell
python -m pip install -r smarthire_ai\requirements.txt
python -m uvicorn smarthire_api.main:app --app-dir smarthire_ai --reload
```

Open the interactive API documentation at `http://127.0.0.1:8000/docs`.

## Run tests

```powershell
python -m pytest smarthire_ai\tests -v
```

The SQLite database is created at `smarthire_ai\smarthire.db` on startup.

