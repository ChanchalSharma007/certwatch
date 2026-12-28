"""Build the repositories that application services depend on."""

from dataclasses import dataclass
from typing import Protocol

from certwatch.config import Settings
from certwatch.repositories.access_token_repository import PostgresAccessTokenRepository
from certwatch.repositories.account_repository import PostgresAccountRepository
from certwatch.repositories.asset_repository import PostgresAssetRepository
from certwatch.repositories.owner_login_writer import PostgresOwnerLoginWriter
from certwatch.repositories.owner_repository import PostgresOwnerRepository
from certwatch.repositories.project_reassignment_writer import (
    PostgresProjectReassignmentWriter,
)
from certwatch.repositories.project_repository import PostgresProjectRepository
from certwatch.repositories.renewal_repository import PostgresRenewalRepository
from certwatch.repositories.renewal_store import PostgresRenewalStore
from certwatch.repositories.renewal_writer import PostgresRenewalWriter
from certwatch.services.asset_service import AssetStore
from certwatch.services.auth_service import AccessTokenStore, AccountLookup
from certwatch.services.credential_service import AccountStore
from certwatch.services.owner_login_service import OwnerLoginWriter
from certwatch.services.owner_service import OwnerStore
from certwatch.services.project_reassignment_service import ProjectReassignmentStore
from certwatch.services.project_service import ProjectStore
from certwatch.services.renewal_service import RenewalStore


class AccountRepository(AccountStore, AccountLookup, Protocol):
    """Account storage used by both sessions and credential management."""


@dataclass(frozen=True)
class Repositories:
    owners: OwnerStore
    accounts: AccountRepository
    tokens: AccessTokenStore
    assets: AssetStore
    projects: ProjectStore
    renewals: RenewalStore
    project_reassignments: ProjectReassignmentStore
    owner_logins: OwnerLoginWriter


def build_repositories(settings: Settings) -> Repositories:
    owners = PostgresOwnerRepository(settings)
    accounts = PostgresAccountRepository(settings, owners)
    assets = PostgresAssetRepository(settings)
    projects = PostgresProjectRepository(settings)
    return Repositories(
        owners=owners,
        accounts=accounts,
        tokens=PostgresAccessTokenRepository(settings),
        assets=assets,
        projects=projects,
        renewals=_renewal_store(settings, assets),
        project_reassignments=PostgresProjectReassignmentWriter(
            settings, projects, assets
        ),
        owner_logins=PostgresOwnerLoginWriter(settings, owners, accounts),
    )


def _renewal_store(
    settings: Settings, assets: PostgresAssetRepository
) -> PostgresRenewalStore:
    renewals = PostgresRenewalRepository(settings)
    return PostgresRenewalStore(
        PostgresRenewalWriter(settings, assets, renewals),
        renewals,
    )
