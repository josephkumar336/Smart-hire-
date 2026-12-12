# Deployment: Vercel + Render

The repository includes `render.yaml` for the FastAPI service and managed PostgreSQL database, and
`frontend/vercel.json` for client-side route fallback.

## Deploy the API and database to Render

1. In Render, choose **New → Blueprint** and select this GitHub repository.
2. Review the `smarthire-api` web service and `smarthire-db` PostgreSQL database before applying.
3. Wait for the API deployment to finish and copy its public origin, for example
   `https://smarthire-api.onrender.com`.
4. In the Render API service environment, update `CORS_ORIGINS` to the final Vercel URL(s), for
   example `https://smarthire.vercel.app`. Keep local origins only if needed for development.
5. Render generates `JWT_SECRET`. Do not replace it with a committed value.

The API uses the Render database connection string. PostgreSQL URLs beginning with `postgres://`
are normalized to the psycopg SQLAlchemy driver by the API.

## Deploy the frontend to Vercel

1. Import the same GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Vercel detects Vite. Set the project environment variable:

   ```text
   VITE_API_URL=https://YOUR-API.onrender.com
   ```

4. Deploy and copy the resulting frontend origin into Render's `CORS_ORIGINS`.
5. Redeploy the API after changing CORS.

`frontend/vercel.json` routes browser paths back to the SPA entry point.

## Local PostgreSQL with Docker Compose

```powershell
docker compose up --build
```

This starts PostgreSQL and the API on ports 5432 and 8000. Start the frontend separately with
`Set-Location frontend; npm ci; npm run dev`.

## Important production follow-ups

- Add Alembic migrations; the current startup creates missing tables but does not migrate changed
  schemas.
- Configure automated database backups and a retention policy.
- Store resumes in private object storage, not in the database; add malware scanning and retention
  controls before handling real applicant documents.
- Add rate limiting, audit events, error monitoring, and email/calendar integrations.
- Configure a custom domain and HTTPS, then verify the exact CORS origins.
- Match scores are rule-based skill overlap. Treat them as reviewer assistance, not automated hiring
  decisions; evaluate bias and validate recommendations before production use.
