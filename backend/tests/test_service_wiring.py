"""Checks that application services can be wired together."""

from dataclasses import replace

import pytest

from certwatch import service_wiring
from certwatch.services.credential_service import CredentialService
from tests.auth_cipher import TEST_SECRET_KEY
from tests.database_fakes import TEST_SETTINGS


def test_build_services_wires_the_credential_service(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    settings = replace(TEST_SETTINGS, secret_key=TEST_SECRET_KEY)
    monkeypatch.setattr(service_wiring, "load_settings", lambda: settings)

    services = service_wiring.build_services()

    assert isinstance(services.credentials, CredentialService)
