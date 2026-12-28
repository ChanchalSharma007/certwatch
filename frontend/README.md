# CertWatch frontend

Next.js App Router UI for CertWatch. Python FastAPI remains the backend; see [`backend/README.md`](../backend/README.md).

```text
frontend/
  app/           Next.js routes and layouts
  features/      One folder per feature: assets, projects, owners,
                 dashboard, reports, auth and shell
  future-scope/  Demo-only features outside the evaluated scope
  shared/        API client, UI pieces, providers, domain rules and types
  test-support/  Shared sample data and fakes for unit tests
  public/        Static files
```

`shared/` never imports from `features/` or `app/`. Features import from `shared/`, and `features/shell/` composes the other features. Modules reached by unit tests use relative imports with the `.ts` extension, because plain Node runs those tests.

## Run locally

Start the FastAPI app first. From the repo root:

```bash
python backend/run_api.py
```

The API listens on [http://127.0.0.1:8000](http://127.0.0.1:8000).

Then, from `frontend/`:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated visits go to `/login`. After sign-in, owners land on Radar (`/`) and admins land on Owners (`/owners`). Admins can only use the Owners screen, and owners cannot open it.

The browser calls `/certwatch-api/...`. Next.js forwards those requests to the FastAPI app, so the UI does not need a separate CORS setup. The login token is kept in `localStorage` and sent as a bearer token.

## Screens

| Path | Screen |
| --- | --- |
| `/login` | Sign in |
| `/` | Radar: projects grouped by expiry status, with the next project to fix |
| `/projects` | Projects, with All / Safe / Due soon / Overdue filters and project creation |
| `/assets?project=` | One project's assets, with search and filters, add asset, project reassignment and the mock Azure sync |
| `/assets/[assetId]` | Asset detail and renewal history, with edit, renew and delete |
| `/azure-sync?project=` | Static explainer for the planned Azure Key Vault sync |
| `/assets`, `/due-soon`, `/overdue` | Redirect to Projects, keeping the matching status filter |
| `/owners` | Admin only: add and edit owners and share their login |
| `/reports` | Project counts, grouped by environment and project |
| `/reports/environments` | Assets by environment, starting with production |
| `/reports/environments/[environment]` | The same report, starting with `dev`, `qa` or `prod` |

Deleting an asset asks for confirmation first. The asset and its renewal history are then removed permanently, and the app returns to the project's asset list.

The mock Azure sync is described in [`future-scope/README.md`](future-scope/README.md).

## Other commands

From `frontend/`:

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
npm start
```
