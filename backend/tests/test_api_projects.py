"""Checks for project listing, scoping, and action summary."""

from dataclasses import asdict
from http import HTTPStatus

from fastapi.testclient import TestClient

from certwatch.api.api_messages import (
    ASSETS_PATH,
    PROJECT_ASSETS_PATH,
    PROJECTS_PATH,
    REPORTS_PROJECTS_PATH,
)
from certwatch.domain.asset_values import EXPIRY_STATUS_OVERDUE
from certwatch.domain.auth_errors import ACCESS_DENIED
from certwatch.services.project_messages import MISSING_PROJECT_OWNER
from tests.api_fakes import api_client, login, seed_owner
from tests.asset_builders import valid_new_asset
from tests.auth_fakes import TEST_OWNER_PASSWORD
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_ID,
    SECOND_OWNER_NAME,
)
from tests.project_fakes import DEFAULT_PROJECT_NAME

SECOND_PROJECT_NAME = "CI CD"
OVERDUE_EXPIRY_DATE = "2026-12-21"
FIRST_PROJECT_ID = 1
SECOND_PROJECT_ID = 2


def test_admin_must_name_an_owner_when_adding_a_project() -> None:
    admin = api_client()

    response = admin.post(PROJECTS_PATH, json={"name": DEFAULT_PROJECT_NAME})

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert response.json()["detail"] == MISSING_PROJECT_OWNER


def test_owner_adds_a_project_for_themselves() -> None:
    admin = api_client()
    seed_owner(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    seed_owner(admin, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    owner = TestClient(admin.app)
    login(owner, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = owner.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": SECOND_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.CREATED
    assert response.json()["owner_id"] == DEFAULT_OWNER_ID


def test_owner_lists_only_their_projects() -> None:
    admin = api_client()
    seed_owner(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    seed_owner(admin, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    admin.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": DEFAULT_OWNER_ID},
    )
    admin.post(
        PROJECTS_PATH,
        json={"name": SECOND_PROJECT_NAME, "owner_id": SECOND_OWNER_ID},
    )
    owner = TestClient(admin.app)
    login(owner, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = owner.get(PROJECTS_PATH)

    assert [project["name"] for project in response.json()] == [DEFAULT_PROJECT_NAME]


def test_project_summary_counts_projects_that_need_action() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    client.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": DEFAULT_OWNER_ID},
    )
    client.post(
        ASSETS_PATH,
        json=asdict(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE)),
    )

    response = client.get(REPORTS_PROJECTS_PATH)

    assert response.status_code == HTTPStatus.OK
    assert response.json()["projects_needing_action"] == 1
    assert response.json()["overdue_project_count"] == 1
    assert response.json()["projects"][0]["action_status"] == EXPIRY_STATUS_OVERDUE


def test_project_assets_returns_only_that_project() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    client.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": DEFAULT_OWNER_ID},
    )
    client.post(ASSETS_PATH, json=asdict(valid_new_asset()))

    response = client.get(PROJECT_ASSETS_PATH.format(project_id=FIRST_PROJECT_ID))

    assert response.status_code == HTTPStatus.OK
    assert response.json()[0]["project_id"] == FIRST_PROJECT_ID


def test_owner_cannot_open_another_owners_project() -> None:
    admin = api_client()
    seed_owner(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    seed_owner(admin, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    admin.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": DEFAULT_OWNER_ID},
    )
    admin.post(
        PROJECTS_PATH,
        json={"name": SECOND_PROJECT_NAME, "owner_id": SECOND_OWNER_ID},
    )
    owner = TestClient(admin.app)
    login(owner, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = owner.get(PROJECT_ASSETS_PATH.format(project_id=SECOND_PROJECT_ID))

    assert response.status_code == HTTPStatus.FORBIDDEN
    assert response.json()["detail"] == ACCESS_DENIED
