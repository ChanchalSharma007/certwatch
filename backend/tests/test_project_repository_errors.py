"""Checks for project repository error translation."""

from collections.abc import Callable

import pytest

from certwatch.db.session import (
    DatabaseQueryError,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.project_errors import (
    DuplicateProjectNameError,
    ProjectNotFoundError,
)
from certwatch.repositories.project_repository import (
    PostgresProjectRepository,
    ProjectRepositoryError,
)
from certwatch.repositories.project_sql import (
    INSERT_PROJECT,
    SELECT_PROJECT_BY_ID,
    SELECT_PROJECT_NAME_FOR_OWNER,
    SELECT_PROJECTS,
    SELECT_PROJECTS_FOR_OWNER,
    UPDATE_PROJECT_OWNER,
)
from tests.database_fakes import ROW_ID, ROW_NAME, TEST_SETTINGS, ScriptedSession

RepositoryCall = Callable[[PostgresProjectRepository], object]


@pytest.mark.parametrize(
    ("statement", "call", "message"),
    [
        (
            INSERT_PROJECT,
            lambda projects: projects.add(ROW_NAME, ROW_ID),
            f"Could not add project '{ROW_NAME}'.",
        ),
        (
            SELECT_PROJECTS,
            PostgresProjectRepository.list_all,
            "Could not list projects.",
        ),
        (
            SELECT_PROJECTS_FOR_OWNER,
            lambda projects: projects.list_for_owner(ROW_ID),
            f"Could not list projects for owner #{ROW_ID}.",
        ),
        (
            SELECT_PROJECT_BY_ID,
            lambda projects: projects.get_by_id(ROW_ID),
            f"Could not load project #{ROW_ID}.",
        ),
        (
            SELECT_PROJECT_NAME_FOR_OWNER,
            lambda projects: projects.name_exists_for_owner(ROW_ID, ROW_NAME),
            f"Could not check project name '{ROW_NAME}'.",
        ),
    ],
)
def test_failed_project_query_names_the_operation(
    session: ScriptedSession, statement: str, call: RepositoryCall, message: str
) -> None:
    session.fail(statement, DatabaseQueryError)

    with pytest.raises(ProjectRepositoryError) as raised:
        call(PostgresProjectRepository(TEST_SETTINGS))

    assert str(raised.value) == message
    assert isinstance(raised.value.__cause__, DatabaseQueryError)


def test_duplicate_project_insert_reports_the_name(session: ScriptedSession) -> None:
    session.fail(INSERT_PROJECT, UniqueConstraintError)

    with pytest.raises(DuplicateProjectNameError) as raised:
        PostgresProjectRepository(TEST_SETTINGS).add(ROW_NAME, ROW_ID)

    assert raised.value.name == ROW_NAME


def test_project_insert_without_a_row_reports_the_write(
    session: ScriptedSession,
) -> None:
    session.fail(INSERT_PROJECT, MissingDatabaseRowError)

    with pytest.raises(ProjectRepositoryError) as raised:
        PostgresProjectRepository(TEST_SETTINGS).add(ROW_NAME, ROW_ID)

    assert str(raised.value) == f"Project write for '{ROW_NAME}' returned no row."


def test_missing_project_row_reports_the_project(session: ScriptedSession) -> None:
    session.fail(SELECT_PROJECT_BY_ID, MissingDatabaseRowError)

    with pytest.raises(ProjectNotFoundError) as raised:
        PostgresProjectRepository(TEST_SETTINGS).get_by_id(ROW_ID)

    assert raised.value.project_id == ROW_ID


def test_owner_change_for_a_missing_project_reports_the_project(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_PROJECT_OWNER, MissingDatabaseRowError)

    with pytest.raises(ProjectNotFoundError):
        PostgresProjectRepository(TEST_SETTINGS).update_owner(session, ROW_ID, ROW_ID)


def test_owner_change_onto_a_duplicate_name_reports_the_name(
    session: ScriptedSession,
) -> None:
    session.fail(UPDATE_PROJECT_OWNER, UniqueConstraintError)

    with pytest.raises(DuplicateProjectNameError) as raised:
        PostgresProjectRepository(TEST_SETTINGS).update_owner(session, ROW_ID, ROW_ID)

    assert raised.value.name == ROW_NAME
