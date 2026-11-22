# Deployment

## Staging on Vercel + Supabase (personal accounts)

Vercel builds from GitHub `main`. Environment variables (Project → Settings → Environment Variables):

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Supabase **pooler** connection string (transaction mode, port 6543) |
| `DATABASE_SSL` | `true` |
| `DATABASE_POOL_MAX` | `3` |
| `NEXT_PUBLIC_GA_ID` | optional, GA4 measurement ID |
| `NEXT_PUBLIC_RANKING_IMAGES_BASE_URL` | optional, where the summary graphs are hosted (default `/rankings`, i.e. `public/rankings`; point at S3/CDN later). Build-time. |

Load the schema and data from any machine that can reach the database:

```bash
export DATABASE_URL='postgresql://…'   DATABASE_SSL=true
npm ci
npm run db:migrate
npm run ingest -- /path/to/workbook.xlsx            # tab "2014 - 2024"
npm run ingest:english-2024                          # 2024 English-4 potential (see docs/phase-3-plan.md)
```

Pages are rendered on first request and cached for an hour. After re-importing data, redeploy (or wait an hour).
Search engines are blocked (`ALLOW_INDEXING` unset).

## Hasadna (Docker + Kubernetes)

See `docs/architecture.md`. Build the image with the `Dockerfile` (target `run`), provide `DATABASE_URL` (and `DATABASE_SSL` if needed),
run migrations/imports with the `tools` target (`docker-compose.yml` shows the commands) and set `ALLOW_INDEXING=true` when going public.
