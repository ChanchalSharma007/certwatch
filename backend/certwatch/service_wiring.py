"""Build application services from settings and repositories."""

from dataclasses import dataclass

from certwatch.clock import Clock, SystemClock
from certwatch.config import Settings
from certwatch.policies import DefaultExpiryPolicy
from certwatch.repository_wiring import Repositories, build_repositories
from certwatch.services.asset_service import AssetService, AssetServiceDependencies
from certwatch.services.auth_service import AuthService, AuthServiceDependencies
from certwatch.services.credential_service import CredentialService
from certwatch.services.expiry_classifier import ExpiryClassifier
from certwatch.services.inventory_access import InventoryAccess
from certwatch.services.owner_login_service import OwnerLoginService
from certwatch.services.owner_service import OwnerService
from certwatch.services.password_cipher import PasswordCipher
from certwatch.services.project_reassignment_service import (
    ProjectReassignmentDependencies,
    ProjectReassignmentService,
)
from certwatch.services.project_service import ProjectService
from certwatch.services.renewal_service import RenewalService
from certwatch.services.report_service import ReportService


@dataclass(frozen=True)
class AppServices:
    owners: OwnerService
    assets: AssetService
    renewals: RenewalService
    reports: ReportService
    auth: AuthService
    credentials: CredentialService
    projects: ProjectService
    project_reassignment: ProjectReassignmentService
    inventory: InventoryAccess
    owner_logins: OwnerLoginService


@dataclass(frozen=True)
class ServiceSettings:
    due_soon_days: int
    token_hours: int
    secret_key: str


def build_services(settings: Settings) -> AppServices:
    return assemble_services(
        build_repositories(settings),
        SystemClock(),
        ServiceSettings(
            due_soon_days=settings.due_soon_days,
            token_hours=settings.token_hours,
            secret_key=settings.secret_key,
        ),
    )


def assemble_services(
    repositories: Repositories, clock: Clock, settings: ServiceSettings
) -> AppServices:
    owners = OwnerService(repositories.owners)
    assets = _asset_service(repositories, clock, settings.due_soon_days)
    reports = ReportService(assets)
    projects = ProjectService(repositories.projects, repositories.owners, assets)
    credentials = CredentialService(
        repositories.accounts, PasswordCipher(settings.secret_key)
    )
    return AppServices(
        owners=owners,
        assets=assets,
        renewals=RenewalService(repositories.assets, repositories.renewals, clock),
        reports=reports,
        auth=_auth_service(repositories, clock, settings.token_hours),
        credentials=credentials,
        projects=projects,
        project_reassignment=_project_reassignment_service(repositories, projects),
        inventory=InventoryAccess(projects, assets, reports),
        owner_logins=OwnerLoginService(owners, credentials, repositories.owner_logins),
    )


def ensure_admin_account(settings: Settings, credentials: CredentialService) -> None:
    if settings.admin_email == "" or settings.admin_password == "":
        return
    credentials.ensure_admin_account(
        settings.admin_email,
        settings.admin_password,
        settings.admin_name,
    )


def _asset_service(
    repositories: Repositories, clock: Clock, due_soon_days: int
) -> AssetService:
    return AssetService(
        AssetServiceDependencies(
            assets=repositories.assets,
            owners=repositories.owners,
            projects=repositories.projects,
            expiry=ExpiryClassifier(DefaultExpiryPolicy(due_soon_days), clock),
        )
    )


def _auth_service(
    repositories: Repositories, clock: Clock, token_hours: int
) -> AuthService:
    return AuthService(
        AuthServiceDependencies(
            accounts=repositories.accounts,
            tokens=repositories.tokens,
            clock=clock,
            token_hours=token_hours,
        )
    )


def _project_reassignment_service(
    repositories: Repositories, projects: ProjectService
) -> ProjectReassignmentService:
    return ProjectReassignmentService(
        ProjectReassignmentDependencies(
            projects=repositories.projects,
            owners=repositories.owners,
            store=repositories.project_reassignments,
            visibility=projects,
        )
    )
