"""Checks for asset summary reporting."""

from datetime import date

from certwatch.domain.asset_values import (
    ENVIRONMENT_DEV,
    ENVIRONMENT_PROD,
    ENVIRONMENT_QA,
)
from certwatch.domain.report import GroupCount
from tests.asset_builders import valid_new_asset
from tests.report_fakes import ReportHarness, harness_with_default_owner

OVERDUE_EXPIRY_DATE = "2026-12-21"
DUE_SOON_EXPIRY_DATE = "2027-01-07"
OK_EXPIRY_DATE = "2027-01-15"
LATER_TODAY = date(2027, 2, 1)
EMPTY_ASSET_COUNT = 0
ONE_ASSET = 1
TWO_ASSETS = 2
THREE_ASSETS = 3
OVERDUE_ASSET_NAME = "GitHub Actions deploy token"
DUE_SOON_ASSET_NAME = "staging.internal TLS"
OK_ASSET_NAME = "Payment gateway client secret"
DEV_ASSET_NAME = "dev.internal TLS"


def test_summary_total_is_zero_when_no_assets_exist() -> None:
    harness = harness_with_default_owner()

    summary = harness.reports.build_summary()

    assert summary.total_assets == EMPTY_ASSET_COUNT


def test_summary_overdue_count_is_zero_when_no_assets_exist() -> None:
    harness = harness_with_default_owner()

    summary = harness.reports.build_summary()

    assert summary.overdue_count == EMPTY_ASSET_COUNT


def test_summary_due_soon_count_is_zero_when_no_assets_exist() -> None:
    harness = harness_with_default_owner()

    summary = harness.reports.build_summary()

    assert summary.due_soon_count == EMPTY_ASSET_COUNT


def test_summary_ok_count_is_zero_when_no_assets_exist() -> None:
    harness = harness_with_default_owner()

    summary = harness.reports.build_summary()

    assert summary.ok_count == EMPTY_ASSET_COUNT


def test_summary_environment_counts_are_empty_when_no_assets_exist() -> None:
    harness = harness_with_default_owner()

    summary = harness.reports.build_summary()

    assert summary.counts_by_environment == ()


def test_summary_total_counts_every_saved_asset() -> None:
    harness = _harness_with_mixed_expiry_assets()

    summary = harness.reports.build_summary()

    assert summary.total_assets == THREE_ASSETS


def test_summary_counts_overdue_assets() -> None:
    harness = _harness_with_mixed_expiry_assets()

    summary = harness.reports.build_summary()

    assert summary.overdue_count == ONE_ASSET


def test_summary_counts_due_soon_assets() -> None:
    harness = _harness_with_mixed_expiry_assets()

    summary = harness.reports.build_summary()

    assert summary.due_soon_count == ONE_ASSET


def test_summary_counts_ok_assets() -> None:
    harness = _harness_with_mixed_expiry_assets()

    summary = harness.reports.build_summary()

    assert summary.ok_count == ONE_ASSET


def test_summary_classifies_with_the_injected_clock() -> None:
    harness = harness_with_default_owner(today=LATER_TODAY)
    harness.assets.add_asset(valid_new_asset(expiry_date=OK_EXPIRY_DATE))

    summary = harness.reports.build_summary()

    assert summary.overdue_count == ONE_ASSET


def test_summary_counts_assets_by_environment() -> None:
    harness = _harness_with_mixed_environments()

    summary = harness.reports.build_summary()

    assert summary.counts_by_environment == (
        GroupCount(label=ENVIRONMENT_DEV, count=ONE_ASSET),
        GroupCount(label=ENVIRONMENT_QA, count=ONE_ASSET),
        GroupCount(label=ENVIRONMENT_PROD, count=TWO_ASSETS),
    )


def test_summary_omits_environments_with_no_assets() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(environment=ENVIRONMENT_PROD))

    summary = harness.reports.build_summary()

    assert summary.counts_by_environment == (
        GroupCount(label=ENVIRONMENT_PROD, count=ONE_ASSET),
    )


def _harness_with_mixed_expiry_assets() -> ReportHarness:
    harness = harness_with_default_owner()
    harness.assets.add_asset(
        valid_new_asset(name=OK_ASSET_NAME, expiry_date=OK_EXPIRY_DATE)
    )
    harness.assets.add_asset(
        valid_new_asset(
            name=DUE_SOON_ASSET_NAME,
            expiry_date=DUE_SOON_EXPIRY_DATE,
        )
    )
    harness.assets.add_asset(
        valid_new_asset(
            name=OVERDUE_ASSET_NAME,
            expiry_date=OVERDUE_EXPIRY_DATE,
        )
    )
    return harness


def _harness_with_mixed_environments() -> ReportHarness:
    harness = harness_with_default_owner()
    harness.assets.add_asset(
        valid_new_asset(name=DEV_ASSET_NAME, environment=ENVIRONMENT_DEV)
    )
    harness.assets.add_asset(
        valid_new_asset(name=DUE_SOON_ASSET_NAME, environment=ENVIRONMENT_QA)
    )
    harness.assets.add_asset(
        valid_new_asset(name=OK_ASSET_NAME, environment=ENVIRONMENT_PROD)
    )
    harness.assets.add_asset(
        valid_new_asset(
            name=OVERDUE_ASSET_NAME, environment=ENVIRONMENT_PROD
        )
    )
    return harness
