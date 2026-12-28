"""Checks for project view and summary building."""

from certwatch.domain.asset_values import EXPIRY_STATUS_OK, EXPIRY_STATUS_OVERDUE
from certwatch.domain.project import Project
from certwatch.services.project_view import project_summary, project_view
from tests.asset_builders import DEFAULT_PROJECT_ID, valid_new_asset
from tests.owner_builders import DEFAULT_OWNER_ID, DEFAULT_OWNER_NAME
from tests.project_fakes import DEFAULT_PROJECT_NAME
from tests.report_fakes import harness_with_default_owner

OVERDUE_EXPIRY_DATE = "2026-12-21"
PROJECT = Project(
    id=DEFAULT_PROJECT_ID, name=DEFAULT_PROJECT_NAME, owner_id=DEFAULT_OWNER_ID
)
OTHER_PROJECT = Project(
    id=DEFAULT_PROJECT_ID + 1, name="Billing", owner_id=DEFAULT_OWNER_ID
)


def test_project_view_marks_a_project_with_an_overdue_asset_as_overdue() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE))

    view = project_view(PROJECT, DEFAULT_OWNER_NAME, harness.assets.list_assets())

    assert view.action_status == EXPIRY_STATUS_OVERDUE
    assert view.overdue_count == 1


def test_project_view_ignores_assets_of_other_projects() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE))

    view = project_view(OTHER_PROJECT, DEFAULT_OWNER_NAME, harness.assets.list_assets())

    assert view.asset_count == 0
    assert view.action_status == EXPIRY_STATUS_OK


def test_project_summary_counts_projects_needing_action() -> None:
    harness = harness_with_default_owner()
    harness.assets.add_asset(valid_new_asset(expiry_date=OVERDUE_EXPIRY_DATE))
    assets = harness.assets.list_assets()
    views = (
        project_view(PROJECT, DEFAULT_OWNER_NAME, assets),
        project_view(OTHER_PROJECT, DEFAULT_OWNER_NAME, assets),
    )

    summary = project_summary(views)

    assert summary.total_projects == 2
    assert summary.projects_needing_action == 1
    assert summary.ok_project_count == 1
