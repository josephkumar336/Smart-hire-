# SmartHire Deployment Guide

## Recommended production architecture

- **Frontend:** Vercel or Cloudflare Pages
- **API:** Render, Railway, Azure Container Apps, or Fly.io
- **Database:** PostgreSQL (Neon, Supabase, or managed Azure PostgreSQL)
- **File storage:** S3-compatible object storage for resumes and attachments
- **Cache/jobs:** Redis for queues, email, notifications, and background AI tasks
- **Secrets:** Platform secret manager or Azure Key Vault

## Environment variables

Set these on the API service:

```text
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET=<32-plus-character-random-secret>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_MINUTES=60
```

Set the frontend API URL to the deployed API origin through `VITE_API_URL` if the frontend is
deployed separately.

## Docker API deployment

Build and run locally:

```powershell
docker compose up --build
```

For production, use PostgreSQL instead of SQLite and use a migration tool such as Alembic before
production starts.

## Recommended rollout

1. Deploy PostgreSQL and run migrations.
2. Deploy the FastAPI API.
3. Deploy the React frontend.
4. Add custom-domain HTTPS and CORS allow-list entries.
5. Add monitoring, audit logs, automated backups, rate limiting, and resume malware scanning.
