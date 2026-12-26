# CertWatch frontend

Next.js App Router UI for CertWatch. Python FastAPI remains the backend.

```text
frontend/
  app/           Next.js routes and layouts
  components/    Shared UI pieces
  lib/           API client and other helpers
  types/         JSON types that match the FastAPI payloads
  public/        Static files
```

## Run locally

Start the FastAPI app first. From the repo root:

```bash
python backend/api.py
```

The API listens on [http://127.0.0.1:8000](http://127.0.0.1:8000).

Then, from `frontend/`:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated visits go to `/login`. After sign-in, Radar is `/`.

The browser calls `/certwatch-api/...`. Next.js forwards those requests to the FastAPI app, so the UI does not need a separate CORS setup.

## Screens

| Path | Screen |
| --- | --- |
| `/login` | Sign in |
| `/` | Radar |
| `/assets` | Project tiles, or one project's assets with `?project=` |
| `/assets/[assetId]` | Asset detail |
| `/projects` | Projects |
| `/due-soon` | Projects due soon |
| `/overdue` | Overdue projects |
| `/owners` | Owners |
| `/reports` | Summary report |
| `/reports/owners` | Assets by owner |
| `/reports/environments` | Assets by environment |

## Other commands

From `frontend/`:

```bash
npm test
npm run lint
npm run build
npm start
```
