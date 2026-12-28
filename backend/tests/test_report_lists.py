"""Checks for environment report lists."""

from datetime import date

import pytest

from certwatch.domain.asset import AssetView
from certwatch.domain.asset_errors import AssetValidationError
from certwatch.domain.asset_values import (
    ENVIRONMENT_DEV,
    ENVIRONMENT_PROD,
    ENVIRONMENT_QA,
    EXPIRY_STATUS_OVERDUE,
)
from certwatch.services.report_service import ReportService
from tests.asset_builders import valid_new_asset
from tests.report_fakes import ReportHarness, harness_with_default_owner

INVALID_ENVIRONMENT = "staging"
PADDED_ENVIRONMENT = "  prod  "
OK_EXPIRY_DATE = "2027-01-15"
LATER_TODAY = date(2027, 2, 1)
ALICE_ASSET_NAME = "api.company.com TLS"
QA_ASSET_NAME = "staging.internal TLS"
DEV_ASSET_NAME = "dev.internal TLS"


def test_list_assets_for_environment_returns_only_that_environment() -> None:
    harness = _harness_with_mixed_environments()

    assets = harness.reports.list_assets_for_environment(ENVIRONMENT_PROD)

    assert [asset.name for asset in assets] == [ALICE_ASSET_NAME]


def test_list_assets_for_environment_trims_the_environment() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(environment=ENVIRONMENT_PROD))

    assets = harness.reports.list_assets_for_environment(PADDED_ENVIRONMENT)

    assert [asset.environment for asset in assets] == [ENVIRONMENT_PROD]


def test_list_assets_for_environment_returns_empty_when_none_match() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(environment=ENVIRONMENT_PROD))

    assets = harness.reports.list_assets_for_environment(ENVIRONMENT_QA)

    assert assets == []


def test_list_assets_for_environment_classifies_with_the_injected_clock() -> None:
    harness = harness_with_default_owner(today=LATER_TODAY)
    harness.assets.add_asset(
        valid_new_asset(
            environment=ENVIRONMENT_PROD,
            expiry_date=OK_EXPIRY_DATE,
        )
    )

    assets = harness.reports.list_assets_for_environment(ENVIRONMENT_PROD)

    assert assets[0].expiry_status == EXPIRY_STATUS_OVERDUE


def test_list_assets_for_environment_rejects_an_unknown_environment() -> None:
    harness = harness_with_default_owner()

    with pytest.raises(AssetValidationError, match="environment"):
        harness.reports.list_assets_for_environment(INVALID_ENVIRONMENT)


def test_list_assets_for_environment_validates_before_listing_assets() -> None:
    reports = ReportService(_UnreachableAssetLister())

    with pytest.raises(AssetValidationError, match="environment"):
        reports.list_assets_for_environment(INVALID_ENVIRONMENT)


class _UnreachableAssetLister:
    def list_assets(self) -> list[AssetView]:
        raise AssertionError("Assets were listed for an unknown environment.")


def _harness_with_mixed_environments() -> ReportHarness:
    harness = harness_with_default_owner()
    harness.assets.add_asset(
        valid_new_asset(name=DEV_ASSET_NAME, environment=ENVIRONMENT_DEV)
    )
    harness.assets.add_asset(
        valid_new_asset(name=QA_ASSET_NAME, environment=ENVIRONMENT_QA)
    )
    harness.assets.add_asset(
        valid_new_asset(name=ALICE_ASSET_NAME, environment=ENVIRONMENT_PROD)
    )
    return harness
