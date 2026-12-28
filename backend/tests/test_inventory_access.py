"""Checks for account-scoped inventory reads and project ownership."""

import pytest

from certwatch.domain.account import Account
from certwatch.domain.asset_errors import AssetValidationError
from certwatch.domain.asset_values import ENVIRONMENT_PROD
from certwatch.domain.auth_errors import AccessDeniedError
from certwatch.domain.roles import ROLE_EMPLOYEE
from tests.api_fakes import app_services
from tests.asset_builders import valid_new_asset
from tests.auth_fakes import TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_OWNER_PASSWORD
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_ID,
    SECOND_OWNER_NAME,
)
from tests.project_fakes import DEFAULT_PROJECT_NAME

INVALID_ENVIRONMENT = "staging"
UNLINKED_ACCOUNT = Account(
    id=9,
    email="employee@example.com",
    role=ROLE_EMPLOYEE,
    owner_id=None,
    is_active=True,
    display_name="Employee",
)


def test_environment_assets_include_only_the_owners_projects() -> None:
    services = app_services()
    services.owner_logins.add_owner(
        DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD
    )
    services.owner_logins.add_owner(
        SECOND_OWNER_NAME, SECOND_OWNER_EMAIL, TEST_OWNER_PASSWORD
    )
    own_project = services.projects.add_project(DEFAULT_PROJECT_NAME, DEFAULT_OWNER_ID)
    other_project = services.projects.add_project(DEFAULT_PROJECT_NAME, SECOND_OWNER_ID)
    own_asset = services.assets.add_asset(valid_new_asset(project_id=own_project.id))
    services.assets.add_asset(
        valid_new_asset(owner_id=SECOND_OWNER_ID, project_id=other_project.id)
    )
    owner = services.auth.login(DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD).account

    assets = services.inventory.list_assets_for_environment(owner, ENVIRONMENT_PROD)

    assert [asset.id for asset in assets] == [own_asset.id]


def test_environment_assets_are_all_visible_to_the_admin() -> None:
    services = app_services()
    services.owner_logins.add_owner(
        DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD
    )
    services.projects.add_project(DEFAULT_PROJECT_NAME, DEFAULT_OWNER_ID)
    asset = services.assets.add_asset(valid_new_asset())
    admin = services.auth.login(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD).account

    assets = services.inventory.list_assets_for_environment(admin, ENVIRONMENT_PROD)

    assert [found.id for found in assets] == [asset.id]


def test_environment_is_validated_before_account_access() -> None:
    services = app_services()

    with pytest.raises(AssetValidationError):
        services.inventory.list_assets_for_environment(
            UNLINKED_ACCOUNT, INVALID_ENVIRONMENT
        )


def test_account_without_an_owner_cannot_add_a_project() -> None:
    services = app_services()

    with pytest.raises(AccessDeniedError):
        services.projects.add_project_for_account(
            UNLINKED_ACCOUNT, DEFAULT_PROJECT_NAME, DEFAULT_OWNER_ID
        )
