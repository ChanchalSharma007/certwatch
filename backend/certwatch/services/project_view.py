"""Build project views and the project action summary."""

from certwatch.domain.asset import AssetView
from certwatch.domain.asset_values import (
    EXPIRY_STATUS_DUE_SOON,
    EXPIRY_STATUS_OK,
    EXPIRY_STATUS_OVERDUE,
)
from certwatch.domain.project import Project, ProjectSummary, ProjectView
from certwatch.services.report_counts import status_count


def project_view(
    project: Project, owner_name: str, assets: list[AssetView]
) -> ProjectView:
    project_assets = [asset for asset in assets if asset.project_id == project.id]
    overdue_count = status_count(project_assets, EXPIRY_STATUS_OVERDUE)
    due_soon_count = status_count(project_assets, EXPIRY_STATUS_DUE_SOON)
    return ProjectView(
        id=project.id,
        name=project.name,
        owner_id=project.owner_id,
        owner_name=owner_name,
        asset_count=len(project_assets),
        overdue_count=overdue_count,
        due_soon_count=due_soon_count,
        ok_count=status_count(project_assets, EXPIRY_STATUS_OK),
        action_status=_action_status(overdue_count, due_soon_count),
    )


def project_summary(projects: tuple[ProjectView, ...]) -> ProjectSummary:
    overdue_count = _project_status_count(projects, EXPIRY_STATUS_OVERDUE)
    due_soon_count = _project_status_count(projects, EXPIRY_STATUS_DUE_SOON)
    return ProjectSummary(
        total_projects=len(projects),
        projects_needing_action=overdue_count + due_soon_count,
        overdue_project_count=overdue_count,
        due_soon_project_count=due_soon_count,
        ok_project_count=_project_status_count(projects, EXPIRY_STATUS_OK),
        projects=projects,
    )


def _action_status(overdue_count: int, due_soon_count: int) -> str:
    if overdue_count > 0:
        return EXPIRY_STATUS_OVERDUE
    if due_soon_count > 0:
        return EXPIRY_STATUS_DUE_SOON
    return EXPIRY_STATUS_OK


def _project_status_count(projects: tuple[ProjectView, ...], action_status: str) -> int:
    return len(
        [project for project in projects if project.action_status == action_status]
    )
