"""Checks that application services can be wired together."""

from dataclasses import replace

import pytest

from certwatch.domain.auth_errors import InvalidCredentialsError
from certwatch.domain.roles import ROLE_ADMIN
from certwatch.service_wiring import (
    assemble_services,
    build_services,
    ensure_admin_account,
)
from certwatch.services.credential_service import CredentialService
from tests.api_fakes import TEST_SERVICE_SETTINGS, in_memory_repositories
from tests.asset_fakes import TEST_TODAY
from tests.auth_cipher import TEST_SECRET_KEY
from tests.auth_fakes import TEST_ADMIN_EMAIL, TEST_ADMIN_NAME, TEST_ADMIN_PASSWORD
from tests.database_fakes import TEST_SETTINGS
from tests.fixed_clock import FixedClock

ADMIN_SETTINGS = replace(
    TEST_SETTINGS,
    admin_email=TEST_ADMIN_EMAIL,
    admin_password=TEST_ADMIN_PASSWORD,
    admin_name=TEST_ADMIN_NAME,
)


def test_build_services_wires_the_credential_service() -> None:
    settings = replace(TEST_SETTINGS, secret_key=TEST_SECRET_KEY)

    services = build_services(settings)

    assert isinstance(services.credentials, CredentialService)


def test_ensure_admin_account_creates_the_configured_admin() -> None:
    services = assemble_services(
        in_memory_repositories(), FixedClock(TEST_TODAY), TEST_SERVICE_SETTINGS
    )

    ensure_admin_account(ADMIN_SETTINGS, services.credentials)

    issued = services.auth.login(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD)
    assert issued.account.role == ROLE_ADMIN


def test_ensure_admin_account_skips_when_no_admin_is_configured() -> None:
    services = assemble_services(
        in_memory_repositories(), FixedClock(TEST_TODAY), TEST_SERVICE_SETTINGS
    )

    ensure_admin_account(TEST_SETTINGS, services.credentials)

    with pytest.raises(InvalidCredentialsError):
        services.auth.login(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD)
