"""In-memory application services for HTTP API tests."""

from fastapi.testclient import TestClient

from certwatch.api.api_messages import AUTH_LOGIN_PATH, OWNERS_PATH, PROJECTS_PATH
from certwatch.api.app import create_app
from certwatch.clock import Clock
from certwatch.config.settings_keys import DEFAULT_DUE_SOON_DAYS
from certwatch.repository_wiring import Repositories
from certwatch.service_wiring import AppServices, ServiceSettings, assemble_services
from tests.asset_fakes import TEST_TODAY, InMemoryAssetRepository
from tests.auth_cipher import TEST_SECRET_KEY
from tests.auth_fakes import (
    TEST_ADMIN_EMAIL,
    TEST_ADMIN_NAME,
    TEST_ADMIN_PASSWORD,
    TEST_OWNER_PASSWORD,
    TEST_TOKEN_HOURS,
    InMemoryAccessTokenRepository,
    InMemoryAccountRepository,
)
from tests.fixed_clock import FixedClock
from tests.owner_builders import DEFAULT_OWNER_ID
from tests.owner_fakes import InMemoryOwnerRepository
from tests.owner_login_fakes import InMemoryOwnerLoginWriter
from tests.project_fakes import DEFAULT_PROJECT_NAME, InMemoryProjectRepository
from tests.project_reassignment_fakes import InMemoryProjectReassignmentStore
from tests.renewal_fakes import InMemoryRenewalStore

TEST_SERVICE_SETTINGS = ServiceSettings(
    due_soon_days=DEFAULT_DUE_SOON_DAYS,
    token_hours=TEST_TOKEN_HOURS,
    secret_key=TEST_SECRET_KEY,
)


def app_services(clock: Clock | None = None) -> AppServices:
    services = assemble_services(
        in_memory_repositories(),
        FixedClock(TEST_TODAY) if clock is None else clock,
        TEST_SERVICE_SETTINGS,
    )
    services.credentials.ensure_admin_account(
        TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_ADMIN_NAME
    )
    return services


def in_memory_repositories() -> Repositories:
    owners = InMemoryOwnerRepository()
    accounts = InMemoryAccountRepository()
    assets = InMemoryAssetRepository()
    projects = InMemoryProjectRepository()
    return Repositories(
        owners=owners,
        accounts=accounts,
        tokens=InMemoryAccessTokenRepository(),
        assets=assets,
        projects=projects,
        renewals=InMemoryRenewalStore(assets),
        project_reassignments=InMemoryProjectReassignmentStore(projects, assets),
        owner_logins=InMemoryOwnerLoginWriter(owners, accounts),
    )


def api_client() -> TestClient:
    client = TestClient(create_app(app_services()))
    login_as_admin(client)
    return client


def login_as_admin(client: TestClient) -> str:
    return login(client, TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD)


def seed_owner(
    client: TestClient, name: str, email: str, password: str = TEST_OWNER_PASSWORD
) -> None:
    client.post(
        OWNERS_PATH,
        json={"name": name, "email": email, "password": password},
    )


def seed_owner_and_project(client: TestClient, name: str, email: str) -> None:
    seed_owner(client, name, email)
    client.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": DEFAULT_OWNER_ID},
    )


def login(client: TestClient, email: str, password: str) -> str:
    response = client.post(AUTH_LOGIN_PATH, json={"email": email, "password": password})
    token = str(response.json()["token"])
    client.headers["Authorization"] = f"Bearer {token}"
    return token
