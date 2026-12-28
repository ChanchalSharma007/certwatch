"""Checks for the HTTP API startup sequence."""

import pytest

import run_api
from tests.api_fakes import app_services
from tests.database_fakes import TEST_SETTINGS


def test_start_api_creates_the_admin_before_serving(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    steps: list[str] = []
    services = app_services()
    monkeypatch.setattr(run_api, "load_settings", lambda: TEST_SETTINGS)
    monkeypatch.setattr(
        run_api, "initialize_schema", lambda settings: steps.append("schema")
    )
    monkeypatch.setattr(run_api, "build_services", lambda settings: services)
    monkeypatch.setattr(
        run_api,
        "ensure_admin_account",
        lambda settings, credentials: steps.append("admin"),
    )
    monkeypatch.setattr(run_api, "create_app", lambda wired: steps.append("app"))
    monkeypatch.setattr(
        run_api.uvicorn, "run", lambda app, host, port: steps.append("serve")
    )

    run_api.start_api()

    assert steps == ["schema", "admin", "app", "serve"]
