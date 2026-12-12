# Free demo deployment: Neon + Render + Vercel

This setup uses Vercel Hobby for the React site, a free Render web service for the API, and Neon
Free for PostgreSQL. It is appropriate for a personal demo, not production: the Render service sleeps
after inactivity and takes time to wake, and Neon applies free-tier usage limits.

## 1. Create a free PostgreSQL database on Neon

1. Open [Neon](https://console.neon.tech/) and sign up with GitHub.
2. Create a project and choose a region close to you.
3. On the project dashboard, copy the PostgreSQL connection string. Treat it as a password; do not
   paste it into source files or chat.

## 2. Deploy the API to Render

1. Open [Render](https://dashboard.render.com/) and sign up with GitHub.
2. Select **New → Blueprint** and connect the `josephkumar336/Smart-hire-` repository.
3. Render reads `render.yaml` and creates the API with the **Free** plan. When prompted, paste the
   Neon connection string into `DATABASE_URL`. Render generates the `JWT_SECRET` automatically.
4. Deploy. Wait for the service to finish, then open its `https://...onrender.com/health` URL. It
   should return `{"status":"ok"}`. Save the API base URL.

If Render doesn't prompt for `DATABASE_URL`, open the API service's **Environment** settings, add
`DATABASE_URL`, paste the Neon string there, save, and redeploy. Never commit that value.

## 3. Deploy the frontend to Vercel

1. Open [Vercel](https://vercel.com/) and sign up with GitHub.
2. Select **Add New → Project**, then import `josephkumar336/Smart-hire-`.
3. Set **Root Directory** to `frontend`.
4. Add the environment variable `VITE_API_URL` with the Render API base URL, for example
   `https://smarthire-api.onrender.com` (no trailing slash).
5. Deploy and copy the Vercel domain, for example `https://smart-hire-demo.vercel.app`.

## 4. Allow the Vercel site to call the API

In Render, open the API service's **Environment** settings and set `CORS_ORIGINS` to the exact
Vercel origin, including `https://` and excluding any path. Save and redeploy the API.

## 5. Try it

Open the Vercel site, register a fresh organization, create a job and candidate, create an application,
and schedule an interview. The first request after the Render service sleeps can take about a minute.

## Free-plan cautions

- Render Free web services sleep after 15 minutes without traffic; initial requests after sleep are
  slower. Their local filesystem is temporary, so the app must use Neon rather than SQLite there.
- Neon Free is persistent but has compute, storage, and usage caps. Check the current dashboard limits.
- Vercel Hobby is free for personal projects; check its current terms and limits.
- This is a demo deployment, not production-ready hosting. For real applicant data, plan for managed
  production database backups, migrations, monitoring, privacy controls, and file storage.

## Local PostgreSQL with Docker Compose

```powershell
docker compose up --build
```

This starts PostgreSQL and the API on ports 5432 and 8000. Start the frontend separately with
`Set-Location frontend; npm ci; npm run dev`.
