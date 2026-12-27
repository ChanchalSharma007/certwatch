"""Checks for project handover HTTP route."""

from dataclasses import asdict
from http import HTTPStatus

from fastapi.testclient import TestClient

from certwatch.api.api_messages import (
    ASSETS_PATH,
    PROJECT_ASSETS_PATH,
    PROJECT_OWNER_PATH,
    PROJECTS_PATH,
)
from certwatch.domain.auth_errors import ACCESS_DENIED
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.domain.project_errors import DuplicateProjectNameError
from certwatch.services.project_messages import SAME_PROJECT_OWNER
from tests.api_fakes import api_client, login, login_as_admin, seed_owner
from tests.asset_builders import valid_new_asset
from tests.asset_fakes import DEFAULT_OWNER_EMAIL, DEFAULT_OWNER_NAME
from tests.auth_fakes import TEST_OWNER_PASSWORD
from tests.project_fakes import DEFAULT_PROJECT_NAME

SECOND_OWNER_NAME = "Bob Security"
SECOND_OWNER_EMAIL = "bob@example.com"
FIRST_PROJECT_ID = 1
FIRST_OWNER_ID = 1
SECOND_OWNER_ID = 2
MISSING_PROJECT_ID = 9
MISSING_OWNER_ID = 7


def test_reassign_project_returns_the_updated_project_view() -> None:
    client = _alice_client_with_project()

    response = client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.OK
    assert response.json()["owner_id"] == SECOND_OWNER_ID
    assert response.json()["owner_name"] == SECOND_OWNER_NAME


def test_reassign_project_moves_asset_ownership() -> None:
    client = _alice_client_with_project()
    client.post(ASSETS_PATH, json=asdict(valid_new_asset()))

    client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )
    bob = TestClient(client.app)
    login(bob, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD)
    response = bob.get(PROJECT_ASSETS_PATH.format(project_id=FIRST_PROJECT_ID))

    assert response.json()[0]["owner_id"] == SECOND_OWNER_ID


def test_previous_owner_loses_access_after_reassignment() -> None:
    client = _alice_client_with_project()

    client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )
    response = client.get(PROJECTS_PATH)

    assert response.json() == []


def test_new_owner_can_open_the_reassigned_project() -> None:
    client = _alice_client_with_project()

    client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )
    bob = TestClient(client.app)
    login(bob, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD)
    response = bob.get(PROJECTS_PATH)

    assert [project["name"] for project in response.json()] == [
        DEFAULT_PROJECT_NAME
    ]


def test_reassign_project_rejects_the_current_owner() -> None:
    client = _alice_client_with_project()

    response = client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": FIRST_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert response.json()["detail"] == SAME_PROJECT_OWNER


def test_reassign_project_returns_not_found_for_a_missing_project() -> None:
    client = _alice_client_with_project()

    response = client.put(
        _owner_path(MISSING_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.NOT_FOUND


def test_reassign_project_returns_not_found_for_a_missing_owner() -> None:
    client = _alice_client_with_project()

    response = client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": MISSING_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.NOT_FOUND
    assert response.json()["detail"] == str(OwnerNotFoundError(MISSING_OWNER_ID))


def test_owner_cannot_reassign_another_owners_project() -> None:
    admin = api_client()
    seed_owner(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    seed_owner(admin, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    admin.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": FIRST_OWNER_ID},
    )
    bob = TestClient(admin.app)
    login(bob, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = bob.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.FORBIDDEN
    assert response.json()["detail"] == ACCESS_DENIED


def test_reassign_project_returns_conflict_for_a_duplicate_name() -> None:
    client = _alice_client_with_project()
    admin = TestClient(client.app)
    login_as_admin(admin)
    admin.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": SECOND_OWNER_ID},
    )
    login(client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = client.put(
        _owner_path(FIRST_PROJECT_ID),
        json={"owner_id": SECOND_OWNER_ID},
    )

    assert response.status_code == HTTPStatus.CONFLICT
    assert response.json()["detail"] == str(
        DuplicateProjectNameError(DEFAULT_PROJECT_NAME)
    )


def _alice_client_with_project() -> TestClient:
    admin = api_client()
    seed_owner(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    seed_owner(admin, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    admin.post(
        PROJECTS_PATH,
        json={"name": DEFAULT_PROJECT_NAME, "owner_id": FIRST_OWNER_ID},
    )
    owner = TestClient(admin.app)
    login(owner, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)
    return owner


def _owner_path(project_id: int) -> str:
    return PROJECT_OWNER_PATH.format(project_id=project_id)
