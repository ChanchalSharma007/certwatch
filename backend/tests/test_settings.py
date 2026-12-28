"""Sanity checks for environment settings loading."""

import os
from pathlib import Path

import pytest

from certwatch.config.settings import (
    InvalidSettingError,
    MissingSettingsError,
    Settings,
    load_settings_from,
)
from certwatch.config.settings_keys import (
    CERTWATCH_ENV_PREFIX,
    DB_HOST_KEY,
    DB_NAME_KEY,
    DB_PASSWORD_KEY,
    DB_PORT_KEY,
    DB_USER_KEY,
    DUE_SOON_DAYS_KEY,
    SECRET_KEY_KEY,
)
from tests.auth_cipher import TEST_SECRET_KEY


def test_load_settings_raises_when_required_keys_are_missing(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    _clear_certwatch_env(monkeypatch)
    empty_env = tmp_path / ".env"
    empty_env.write_text("", encoding="utf-8")

    with pytest.raises(MissingSettingsError) as error:
        load_settings_from(empty_env)

    assert DB_HOST_KEY in str(error.value)


def test_load_settings_reads_database_host(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    settings = _settings_from_complete_environment(monkeypatch, tmp_path)

    assert settings.db_host == "db.local"


def test_load_settings_reads_database_port(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    settings = _settings_from_complete_environment(monkeypatch, tmp_path)

    assert settings.db_port == 5433


def test_load_settings_reads_due_soon_days(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    settings = _settings_from_complete_environment(monkeypatch, tmp_path)

    assert settings.due_soon_days == 7


def test_load_settings_rejects_a_non_integer_setting(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    env_file = _complete_environment(monkeypatch, tmp_path)
    monkeypatch.setenv(DB_PORT_KEY, "not-a-port")

    with pytest.raises(InvalidSettingError):
        load_settings_from(env_file)


def test_load_settings_rejects_a_non_positive_setting(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    env_file = _complete_environment(monkeypatch, tmp_path)
    monkeypatch.setenv(DUE_SOON_DAYS_KEY, "0")

    with pytest.raises(InvalidSettingError):
        load_settings_from(env_file)


def _settings_from_complete_environment(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> Settings:
    return load_settings_from(_complete_environment(monkeypatch, tmp_path))


def _complete_environment(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    _clear_certwatch_env(monkeypatch)
    monkeypatch.setenv(DB_HOST_KEY, "db.local")
    monkeypatch.setenv(DB_PORT_KEY, "5433")
    monkeypatch.setenv(DB_NAME_KEY, "certwatch_test")
    monkeypatch.setenv(DB_USER_KEY, "cert_user")
    monkeypatch.setenv(DB_PASSWORD_KEY, "secret")
    monkeypatch.setenv(DUE_SOON_DAYS_KEY, "7")
    monkeypatch.setenv(SECRET_KEY_KEY, TEST_SECRET_KEY)
    empty_env = tmp_path / ".env"
    empty_env.write_text("", encoding="utf-8")
    return empty_env


def _clear_certwatch_env(monkeypatch: pytest.MonkeyPatch) -> None:
    for key in list(os.environ):
        if key.startswith(CERTWATCH_ENV_PREFIX):
            monkeypatch.delenv(key, raising=False)
