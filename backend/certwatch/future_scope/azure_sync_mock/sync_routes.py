"""HTTP route for the mock Azure Key Vault sync."""

import random
from dataclasses import asdict
from http import HTTPStatus

from fastapi import APIRouter, Depends, FastAPI, Request
from fastapi.responses import JSONResponse

from certwatch.api.api_messages import ERROR_DETAIL_KEY
from certwatch.api.auth_access import current_account
from certwatch.domain.account import Account
from certwatch.domain.asset_values import ALLOWED_ENVIRONMENTS
from certwatch.future_scope.azure_sync_mock.sync_service import (
    AzureSyncDependencies,
    AzureSyncService,
)
from certwatch.future_scope.azure_sync_mock.vault_errors import SampleVaultError
from certwatch.future_scope.azure_sync_mock.vault_file import SampleVaultFile
from certwatch.future_scope.azure_sync_mock.vault_messages import (
    AZURE_SYNC_PATH,
    SAMPLE_VAULT_PATH,
)
from certwatch.service_wiring import AppServices

azure_sync_router = APIRouter()


def install_azure_sync_mock(app: FastAPI, services: AppServices) -> None:
    app.state.azure_sync = AzureSyncService(
        AzureSyncDependencies(
            vault=SampleVaultFile(SAMPLE_VAULT_PATH),
            projects=services.projects,
            assets=services.assets,
            renewals=services.renewals,
            pick_environment=_random_environment,
        )
    )
    app.add_exception_handler(SampleVaultError, _handle_sample_vault_error)
    app.include_router(azure_sync_router)


def current_azure_sync(request: Request) -> AzureSyncService:
    return request.app.state.azure_sync


@azure_sync_router.post(AZURE_SYNC_PATH)
def sync_project_from_vault(
    project_id: int,
    account: Account = Depends(current_account),
    azure_sync: AzureSyncService = Depends(current_azure_sync),
) -> dict[str, int]:
    return asdict(azure_sync.sync_project(account, project_id))


def _random_environment() -> str:
    return random.choice(ALLOWED_ENVIRONMENTS)


def _handle_sample_vault_error(
    request: Request, error: SampleVaultError
) -> JSONResponse:
    return JSONResponse(
        status_code=HTTPStatus.BAD_REQUEST,
        content={ERROR_DETAIL_KEY: str(error)},
    )
