"""Checks for asset deletion in the service and over HTTP."""

from dataclasses import asdict
from http import HTTPStatus

import pytest
from fastapi.testclient import TestClient

from certwatch.api.api_messages import ASSET_PATH, ASSETS_PATH
from certwatch.domain.asset_errors import AssetNotFoundError
from certwatch.domain.auth_errors import ACCESS_DENIED
from tests.api_fakes import api_client, login, seed_owner, seed_owner_and_project
from tests.asset_builders import valid_new_asset
from tests.asset_fakes import service_with_owner
from tests.auth_fakes import TEST_OWNER_PASSWORD
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_NAME,
)
from tests.project_fakes import DEFAULT_PROJECT_ID

FIRST_ASSET_ID = 1
MISSING_ASSET_ID = 9


def test_delete_asset_removes_the_asset() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset())

    service.delete_asset(saved.id)

    assert service.list_assets() == []


def test_delete_asset_rejects_a_missing_asset() -> None:
    service = service_with_owner()

    with pytest.raises(AssetNotFoundError, match=str(MISSING_ASSET_ID)):
        service.delete_asset(MISSING_ASSET_ID)


def test_get_asset_project_id_returns_the_assets_project() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset())

    assert service.get_asset_project_id(saved.id) == DEFAULT_PROJECT_ID


def test_delete_route_removes_the_asset_for_an_admin() -> None:
    client = _client_with_asset()

    response = client.delete(_asset_path(FIRST_ASSET_ID))

    assert response.status_code == HTTPStatus.NO_CONTENT
    assert client.get(_asset_path(FIRST_ASSET_ID)).status_code == HTTPStatus.NOT_FOUND


def test_delete_route_lets_the_project_owner_delete_the_asset() -> None:
    client = _client_with_asset()
    login(client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = client.delete(_asset_path(FIRST_ASSET_ID))

    assert response.status_code == HTTPStatus.NO_CONTENT


def test_delete_route_forbids_another_owner() -> None:
    client = _client_with_asset()
    seed_owner(client, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    login(client, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = client.delete(_asset_path(FIRST_ASSET_ID))

    assert response.status_code == HTTPStatus.FORBIDDEN
    assert response.json()["detail"] == ACCESS_DENIED
    assert client.app.state.services.assets.get_asset(FIRST_ASSET_ID).id == (
        FIRST_ASSET_ID
    )


def test_delete_route_returns_not_found_for_a_missing_asset() -> None:
    client = api_client()

    response = client.delete(_asset_path(MISSING_ASSET_ID))

    assert response.status_code == HTTPStatus.NOT_FOUND
    assert response.json()["detail"] == str(AssetNotFoundError(MISSING_ASSET_ID))


def _client_with_asset() -> TestClient:
    client = api_client()
    seed_owner_and_project(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    client.post(ASSETS_PATH, json=asdict(valid_new_asset()))
    return client


def _asset_path(asset_id: int) -> str:
    return ASSET_PATH.format(asset_id=asset_id)
