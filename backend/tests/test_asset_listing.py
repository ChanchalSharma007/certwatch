"""Checks for listing and viewing assets."""

from datetime import date

import pytest

from certwatch.domain.asset_errors import AssetNotFoundError
from certwatch.domain.asset_values import (
    ENVIRONMENT_DEV,
    ENVIRONMENT_PROD,
    EXPIRY_STATUS_DUE_SOON,
    EXPIRY_STATUS_OK,
    EXPIRY_STATUS_OVERDUE,
)
from tests.asset_builders import (
    DEFAULT_ASSET_NAME,
    DEFAULT_PROJECT_ID,
    DEFAULT_SERVICE_NAME,
    valid_new_asset,
)
from tests.asset_fakes import (
    TEST_TODAY,
    InMemoryAssetRepository,
    asset_service,
    service_with_owner,
)
from tests.owner_builders import (
    DEFAULT_OWNER,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER,
    SECOND_OWNER_ID,
    SECOND_OWNER_NAME,
)
from tests.owner_fakes import InMemoryOwnerLookup
from tests.project_fakes import InMemoryProjectRepository

MISSING_ASSET_ID = 9
SECOND_PROJECT_ID = 2
OVERDUE_EXPIRY_DATE = "2026-12-21"
DUE_SOON_EXPIRY_DATE = "2027-01-07"
OK_EXPIRY_DATE = "2027-01-15"


def test_list_assets_returns_empty_when_none_exist() -> None:
    service = service_with_owner()

    assets = service.list_assets()

    assert assets == []


def test_list_assets_includes_owner_name() -> None:
    service = service_with_owner()
    service.add_asset(valid_new_asset())

    assets = service.list_assets()

    assert assets[0].owner_name == DEFAULT_OWNER_NAME


def test_list_assets_returns_saved_assets() -> None:
    service = service_with_owner()
    service.add_asset(valid_new_asset(environment=ENVIRONMENT_DEV))
    service.add_asset(valid_new_asset(environment=ENVIRONMENT_PROD))

    assets = service.list_assets()

    assert [asset.environment for asset in assets] == [
        ENVIRONMENT_DEV,
        ENVIRONMENT_PROD,
    ]


def test_get_asset_returns_the_saved_name() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset())

    asset = service.get_asset(saved.id)

    assert asset.name == DEFAULT_ASSET_NAME


def test_get_asset_includes_owner_name() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset())

    asset = service.get_asset(saved.id)

    assert asset.owner_name == DEFAULT_OWNER_NAME


def test_get_asset_returns_the_service_name() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset())

    asset = service.get_asset(saved.id)

    assert asset.service_name == DEFAULT_SERVICE_NAME


def test_get_asset_rejects_missing_asset() -> None:
    service = service_with_owner()

    with pytest.raises(AssetNotFoundError, match=str(MISSING_ASSET_ID)):
        service.get_asset(MISSING_ASSET_ID)


def test_list_assets_orders_by_name_then_id() -> None:
    owners = InMemoryOwnerLookup()
    owners.add(DEFAULT_OWNER)
    owners.add(SECOND_OWNER)
    service = asset_service(InMemoryAssetRepository(), owners)
    service.add_asset(valid_new_asset(owner_id=DEFAULT_OWNER_ID))
    service.add_asset(valid_new_asset(owner_id=SECOND_OWNER_ID, name="GitHub token"))

    assets = service.list_assets()

    assert [asset.name for asset in assets] == [
        "GitHub token",
        DEFAULT_ASSET_NAME,
    ]


def test_list_assets_for_project_returns_only_that_project() -> None:
    owners = InMemoryOwnerLookup()
    owners.add(DEFAULT_OWNER)
    projects = InMemoryProjectRepository()
    projects.add("Edge Gateway", DEFAULT_OWNER_ID)
    projects.add("Backup", DEFAULT_OWNER_ID)
    service = asset_service(InMemoryAssetRepository(), owners, projects=projects)
    service.add_asset(valid_new_asset(project_id=DEFAULT_PROJECT_ID, name="Edge cert"))
    service.add_asset(valid_new_asset(project_id=SECOND_PROJECT_ID, name="Backup cert"))

    assets = service.list_assets_for_project(DEFAULT_PROJECT_ID)

    assert [asset.name for asset in assets] == ["Edge cert"]


def test_list_assets_includes_each_owner_name() -> None:
    owners = InMemoryOwnerLookup()
    owners.add(DEFAULT_OWNER)
    owners.add(SECOND_OWNER)
    service = asset_service(InMemoryAssetRepository(), owners)
    service.add_asset(valid_new_asset(owner_id=DEFAULT_OWNER_ID))
    service.add_asset(valid_new_asset(owner_id=SECOND_OWNER_ID, name="GitHub token"))

    assets = service.list_assets()

    assert [asset.owner_name for asset in assets] == [
        SECOND_OWNER_NAME,
        DEFAULT_OWNER_NAME,
    ]


def test_list_assets_marks_a_far_expiry_as_ok() -> None:
    service = service_with_owner()
    service.add_asset(valid_new_asset(expiry_date=OK_EXPIRY_DATE))

    assets = service.list_assets()

    assert assets[0].expiry_status == EXPIRY_STATUS_OK


def test_list_assets_marks_expiry_inside_the_threshold_as_due_soon() -> None:
    service = service_with_owner()
    service.add_asset(valid_new_asset(expiry_date=DUE_SOON_EXPIRY_DATE))

    assets = service.list_assets()

    assert assets[0].expiry_status == EXPIRY_STATUS_DUE_SOON


def test_list_assets_marks_a_past_expiry_as_overdue() -> None:
    service = service_with_owner()
    service.add_asset(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE))

    assets = service.list_assets()

    assert assets[0].expiry_status == EXPIRY_STATUS_OVERDUE


def test_get_asset_includes_days_until_expiry() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset(expiry_date=OK_EXPIRY_DATE))

    asset = service.get_asset(saved.id)

    assert asset.days_until_expiry == _days_until(OK_EXPIRY_DATE)


def test_get_asset_includes_negative_days_when_overdue() -> None:
    service = service_with_owner()
    saved = service.add_asset(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE))

    asset = service.get_asset(saved.id)

    assert asset.days_until_expiry == _days_until(OVERDUE_EXPIRY_DATE)


def _days_until(expiry_date: str) -> int:
    return (date.fromisoformat(expiry_date) - TEST_TODAY).days
