"""Shared pytest fixtures."""

import pytest

from tests.database_fakes import ScriptedSession, install_scripted_session


@pytest.fixture
def session(monkeypatch: pytest.MonkeyPatch) -> ScriptedSession:
    return install_scripted_session(monkeypatch)
