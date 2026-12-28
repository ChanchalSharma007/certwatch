# CertWatch backend

FastAPI and PostgreSQL backend for CertWatch. It tracks expiry metadata for certificates, API tokens and client secrets, and never stores the secret values themselves. The web UI is described in [`frontend/README.md`](../frontend/README.md).

```text
backend/
  run_api.py              Starts the API
  certwatch/
    api/                  HTTP routes, request models, JSON mapping and error handling
    services/             Business rules, login and account-scoped access
    domain/               Entities, allowed values, errors and shared interfaces
    policies/             Expiry classification
    repositories/         PostgreSQL persistence and SQL
    db/                   Connection pool, sessions and schema setup
    config/               Settings loaded from .env
    future_scope/         Demo-only features outside the evaluated scope
    repository_wiring.py  Builds the repositories
    service_wiring.py     Builds the services
  scripts/                Database check and table setup
  tests/                  Unit tests with in-memory fakes
```

## Run locally

You need Python 3.11 or later and an existing PostgreSQL database.

From the repo root, create a virtual environment and install the dependencies:

```bash
python -m venv .venv
```

Activate it with `.venv\Scripts\activate` on Windows or `source .venv/bin/activate` on macOS and Linux, then run:

```bash
pip install -r backend/requirements-dev.txt
```

Copy `backend/.env.example` to `backend/.env` and fill in the values:

| Setting | Purpose |
| --- | --- |
| `CERTWATCH_DB_HOST`, `CERTWATCH_DB_PORT`, `CERTWATCH_DB_NAME`, `CERTWATCH_DB_USER`, `CERTWATCH_DB_PASSWORD` | PostgreSQL connection. The port defaults to `5432`. |
| `CERTWATCH_SECRET_KEY` | Fernet key that encrypts copyable owner passwords |
| `CERTWATCH_DUE_SOON_DAYS` | Due-soon window in days. Defaults to `14`. |
| `CERTWATCH_TOKEN_HOURS` | Login token lifetime in hours. Defaults to `8`. |
| `CERTWATCH_ADMIN_NAME`, `CERTWATCH_ADMIN_EMAIL`, `CERTWATCH_ADMIN_PASSWORD` | Optional admin account, created on start when the email and password are set |

Generate a Fernet key with:

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Start the API:

```bash
python backend/run_api.py
```

On start, the API creates or updates its tables. It listens on [http://127.0.0.1:8000](http://127.0.0.1:8000), and the interactive docs are at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

To check the database or create the tables without starting the API, run these from `backend/`:

```bash
python -m scripts.check_db
python -m scripts.init_db
```

## Access

Sign in with `POST /auth/login` and send the returned token as `Authorization: Bearer <token>`. Every route except `/health` and `/auth/login` requires it.

- Admins manage owner accounts and can access every project and asset.
- Owners can access only their own projects and those projects' assets.
- Only a project's current owner can reassign it to another owner.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/auth/logout` | Sign out |
| `GET` | `/auth/me` | Current account |
| `GET` | `/owners` | List owners |
| `POST` | `/owners` | Add an owner and their login (admin) |
| `PUT` | `/owners/{owner_id}` | Update an owner (admin) |
| `GET` | `/projects` | List visible projects with expiry counts |
| `POST` | `/projects` | Add a project |
| `GET` | `/projects/{project_id}` | View a project |
| `GET` | `/projects/{project_id}/assets` | List a project's assets |
| `PUT` | `/projects/{project_id}/owner` | Reassign a project and its assets |
| `POST` | `/assets` | Add an asset |
| `GET` | `/assets/{asset_id}` | View an asset |
| `PUT` | `/assets/{asset_id}` | Update an asset |
| `DELETE` | `/assets/{asset_id}` | Delete an asset and its renewal history |
| `GET` | `/assets/{asset_id}/renewals` | List renewal history |
| `POST` | `/assets/{asset_id}/renewals` | Record a renewal |
| `GET` | `/reports/summary` | Asset counts by expiry status and environment |
| `GET` | `/reports/projects` | Project counts by expiry status |
| `GET` | `/reports/environments/{environment}` | Assets in one environment |
| `POST` | `/projects/{project_id}/azure-sync` | Mock Azure Key Vault sync |

## Rules

- Asset types are `certificate`, `api_token` and `client_secret`. Environments are `dev`, `qa` and `prod`. Dates use `YYYY-MM-DD`.
- An asset always belongs to the owner of its project.
- Expiry status is `OVERDUE` before today, `DUE_SOON` within the due-soon window, and `OK` otherwise.
- A renewal needs a later expiry date and is saved together with the new asset expiry.
- Deleting an asset permanently removes it and its renewal history in one transaction.

The mock Azure sync is described in [`certwatch/future_scope/README.md`](certwatch/future_scope/README.md).

## Checks

From the repo root:

```bash
python -m pytest
python -m ruff check
python -m ruff format --check
```

The tests use in-memory fakes and do not need a database.
