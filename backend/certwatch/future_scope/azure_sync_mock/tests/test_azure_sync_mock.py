"""Checks for the mock Azure Key Vault sync."""

import json
from dataclasses import asdict
from http import HTTPStatus
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from certwatch.api.api_messages import ASSETS_PATH, PROJECT_ASSETS_PATH
from certwatch.domain.asset_values import (
    ASSET_TYPE_API_TOKEN,
    ASSET_TYPE_CERTIFICATE,
    ENVIRONMENT_QA,
)
from certwatch.future_scope.azure_sync_mock.sync_routes import current_azure_sync
from certwatch.future_scope.azure_sync_mock.sync_service import (
    AzureSyncDependencies,
    AzureSyncService,
)
from certwatch.future_scope.azure_sync_mock.vault_file import SampleVaultFile
from certwatch.future_scope.azure_sync_mock.vault_messages import (
    AZURE_SYNC_PATH,
    SAMPLE_VAULT_ENCODING,
    SAMPLE_VAULT_FILE_NAME,
)
from tests.api_fakes import api_client, login, seed_owner, seed_owner_and_project
from tests.asset_builders import (
    DEFAULT_ASSET_NAME,
    DEFAULT_EXPIRY_DATE,
    DEFAULT_PROJECT_ID,
    DEFAULT_SERVICE_NAME,
    valid_new_asset,
)
from tests.auth_fakes import TEST_OWNER_PASSWORD
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_NAME,
)
from tests.project_fakes import DEFAULT_PROJECT_NAME

LATER_EXPIRY_DATE = "2027-06-01"
EARLIER_EXPIRY_DATE = "2027-01-01"
EXISTING_NOTES = "keep these notes"
SYNC_PATH = AZURE_SYNC_PATH.format(project_id=DEFAULT_PROJECT_ID)


@pytest.fixture
def vault_path(tmp_path: Path) -> Path:
    return tmp_path / SAMPLE_VAULT_FILE_NAME


@pytest.fixture
def client(vault_path: Path) -> TestClient:
    admin = api_client()
    seed_owner_and_project(admin, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    services = admin.app.state.services
    azure_sync = AzureSyncService(
        AzureSyncDependencies(
            vault=SampleVaultFile(vault_path),
            projects=services.projects,
            assets=services.assets,
            renewals=services.renewals,
            pick_environment=lambda: ENVIRONMENT_QA,
        )
    )
    admin.app.dependency_overrides[current_azure_sync] = lambda: azure_sync
    return admin


def test_sync_adds_an_expiring_secret_to_the_project(
    client: TestClient, vault_path: Path
) -> None:
    _write_vault(vault_path, [_secret(tags={"asset_type": ASSET_TYPE_API_TOKEN})])

    response = client.post(SYNC_PATH)

    asset = _project_assets(client)[0]
    assert response.json()["added"] == 1
    assert asset["project_id"] == DEFAULT_PROJECT_ID
    assert asset["owner_id"] == DEFAULT_OWNER_ID
    assert asset["environment"] == ENVIRONMENT_QA
    assert asset["asset_type"] == ASSET_TYPE_API_TOKEN
    assert asset["service_name"] == DEFAULT_PROJECT_NAME


def test_sync_ignores_items_without_an_expiry_date(
    client: TestClient, vault_path: Path
) -> None:
    _write_vault(vault_path, [_secret(expiry_date=None)])

    response = client.post(SYNC_PATH)

    assert response.json()["ignored"] == 1
    assert _project_assets(client) == []


def test_sync_marks_certificates_as_certificates(
    client: TestClient, vault_path: Path
) -> None:
    _write_file(vault_path, {"certificates": [_secret()]})

    client.post(SYNC_PATH)

    assert _project_assets(client)[0]["asset_type"] == ASSET_TYPE_CERTIFICATE


def test_second_sync_leaves_existing_assets_unchanged(
    client: TestClient, vault_path: Path
) -> None:
    _write_vault(vault_path, [_secret()])
    client.post(SYNC_PATH)

    response = client.post(SYNC_PATH)

    assert response.json()["unchanged"] == 1
    assert len(_project_assets(client)) == 1


def test_sync_records_a_renewal_for_a_later_expiry(
    client: TestClient, vault_path: Path
) -> None:
    asset_id = client.post(ASSETS_PATH, json=asdict(valid_new_asset())).json()["id"]
    _write_vault(vault_path, [_secret(expiry_date=LATER_EXPIRY_DATE)])

    response = client.post(SYNC_PATH)

    history = client.app.state.services.renewals.list_renewal_history(asset_id)
    assert response.json()["renewed"] == 1
    assert history[0].new_expiry_date == LATER_EXPIRY_DATE


def test_sync_corrects_an_earlier_expiry_and_keeps_existing_details(
    client: TestClient, vault_path: Path
) -> None:
    client.post(ASSETS_PATH, json=asdict(valid_new_asset(notes=EXISTING_NOTES)))
    _write_vault(vault_path, [_secret(expiry_date=EARLIER_EXPIRY_DATE)])

    response = client.post(SYNC_PATH)

    asset = _project_assets(client)[0]
    assert response.json()["updated"] == 1
    assert asset["expiry_date"] == EARLIER_EXPIRY_DATE
    assert asset["service_name"] == DEFAULT_SERVICE_NAME
    assert asset["notes"] == EXISTING_NOTES


def test_sync_reports_a_missing_sample_file(client: TestClient) -> None:
    response = client.post(SYNC_PATH)

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert _project_assets(client) == []


def test_sync_rejects_duplicate_names_before_adding_assets(
    client: TestClient, vault_path: Path
) -> None:
    _write_vault(vault_path, [_secret(), _secret()])

    response = client.post(SYNC_PATH)

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert _project_assets(client) == []


def test_owner_cannot_sync_another_owners_project(
    client: TestClient, vault_path: Path
) -> None:
    _write_vault(vault_path, [_secret()])
    seed_owner(client, SECOND_OWNER_NAME, SECOND_OWNER_EMAIL)
    other_owner = TestClient(client.app)
    login(other_owner, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = other_owner.post(SYNC_PATH)

    assert response.status_code == HTTPStatus.FORBIDDEN


def _secret(**overrides: object) -> dict[str, object]:
    secret: dict[str, object] = {
        "name": DEFAULT_ASSET_NAME,
        "value": "$(sample-value)",
        "expiry_date": DEFAULT_EXPIRY_DATE,
    }
    secret.update(overrides)
    return secret


def _write_vault(path: Path, secrets: list[dict[str, object]]) -> None:
    _write_file(path, {"secrets": secrets})


def _write_file(path: Path, content: dict[str, object]) -> None:
    path.write_text(json.dumps(content), encoding=SAMPLE_VAULT_ENCODING)


def _project_assets(client: TestClient) -> list[dict[str, object]]:
    path = PROJECT_ASSETS_PATH.format(project_id=DEFAULT_PROJECT_ID)
    return client.get(path).json()
