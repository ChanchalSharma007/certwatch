"""HTTP routes for project create, list, detail, assets, and handover."""

from http import HTTPStatus

from fastapi import APIRouter, Depends

from certwatch.api.api_messages import (
    PROJECT_ASSETS_PATH,
    PROJECT_OWNER_PATH,
    PROJECT_PATH,
    PROJECTS_PATH,
    REPORTS_PROJECTS_PATH,
)
from certwatch.api.auth_access import current_account
from certwatch.api.json_mapping import (
    asset_view_json,
    project_json,
    project_summary_json,
    project_view_json,
)
from certwatch.api.request_models import ProjectCreateRequest, ProjectReassignRequest
from certwatch.api.service_access import current_services
from certwatch.domain.account import Account
from certwatch.service_wiring import AppServices

project_router = APIRouter()


@project_router.post(PROJECTS_PATH, status_code=HTTPStatus.CREATED)
def add_project(
    payload: ProjectCreateRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    return project_json(
        services.projects.add_project_for_account(
            account, payload.name, payload.owner_id
        )
    )


@project_router.get(PROJECTS_PATH)
def list_projects(
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> list[dict[str, object]]:
    return [
        project_view_json(project)
        for project in services.projects.list_projects(account)
    ]


@project_router.get(REPORTS_PROJECTS_PATH)
def project_summary(
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    return project_summary_json(services.projects.build_summary(account))


@project_router.get(PROJECT_PATH)
def view_project(
    project_id: int,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    return project_view_json(services.projects.get_project(account, project_id))


@project_router.get(PROJECT_ASSETS_PATH)
def list_project_assets(
    project_id: int,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> list[dict[str, object]]:
    return [
        asset_view_json(asset)
        for asset in services.projects.list_project_assets(account, project_id)
    ]


@project_router.put(PROJECT_OWNER_PATH)
def reassign_project(
    project_id: int,
    payload: ProjectReassignRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    return project_view_json(
        services.project_reassignment.reassign_project(
            account, project_id, payload.owner_id
        )
    )
