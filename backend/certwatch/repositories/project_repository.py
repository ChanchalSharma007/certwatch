"""PostgreSQL persistence for projects."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_connection
from certwatch.db.session import (
    DatabaseRow,
    DatabaseSession,
    MissingDatabaseRowError,
    UniqueConstraintError,
)
from certwatch.domain.project import Project
from certwatch.domain.project_errors import (
    DuplicateProjectNameError,
    ProjectNotFoundError,
)
from certwatch.errors import CertWatchError
from certwatch.repositories.error_translation import (
    replacing_failure,
    translating_database_errors,
)
from certwatch.repositories.project_sql import (
    COLUMN_ID,
    COLUMN_NAME,
    COLUMN_OWNER_ID,
    INSERT_PROJECT,
    SELECT_PROJECT_BY_ID,
    SELECT_PROJECT_NAME_FOR_OWNER,
    SELECT_PROJECTS,
    SELECT_PROJECTS_FOR_OWNER,
    UPDATE_PROJECT_OWNER,
)


class ProjectRepositoryError(CertWatchError):
    """Raised when a project database operation fails."""


class PostgresProjectRepository:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def add(self, name: str, owner_id: int) -> Project:
        with (
            translating_database_errors(
                ProjectRepositoryError, f"Could not add project '{name}'."
            )
            .replacing(UniqueConstraintError, lambda: DuplicateProjectNameError(name))
            .replacing(
                MissingDatabaseRowError,
                lambda: ProjectRepositoryError(
                    f"Project write for '{name}' returned no row."
                ),
            )
        ):
            return self._insert_project(name, owner_id)

    def list_all(self) -> list[Project]:
        with translating_database_errors(
            ProjectRepositoryError, "Could not list projects."
        ):
            return self._fetch_projects(SELECT_PROJECTS, ())

    def list_for_owner(self, owner_id: int) -> list[Project]:
        with translating_database_errors(
            ProjectRepositoryError, f"Could not list projects for owner #{owner_id}."
        ):
            return self._fetch_projects(SELECT_PROJECTS_FOR_OWNER, (owner_id,))

    def get_by_id(self, project_id: int) -> Project:
        with translating_database_errors(
            ProjectRepositoryError, f"Could not load project #{project_id}."
        ).replacing(MissingDatabaseRowError, lambda: ProjectNotFoundError(project_id)):
            return self._fetch_project(project_id)

    def update_owner(
        self, session: DatabaseSession, project_id: int, owner_id: int
    ) -> Project:
        with replacing_failure(
            MissingDatabaseRowError, lambda: ProjectNotFoundError(project_id)
        ).replacing(
            UniqueConstraintError,
            lambda: DuplicateProjectNameError(self.get_by_id(project_id).name),
        ):
            return self._update_owner_row(session, project_id, owner_id)

    def name_exists_for_owner(self, owner_id: int, name: str) -> bool:
        with translating_database_errors(
            ProjectRepositoryError, f"Could not check project name '{name}'."
        ):
            return self._name_is_registered(owner_id, name)

    def _insert_project(self, name: str, owner_id: int) -> Project:
        with open_connection(self._settings) as session:
            row = session.require_one(INSERT_PROJECT, (name, owner_id))
            session.commit()
        return _project_from_row(row)

    def _fetch_projects(
        self, statement: str, parameters: tuple[object, ...]
    ) -> list[Project]:
        with open_connection(self._settings) as session:
            rows = session.fetch_all(statement, parameters)
        return [_project_from_row(row) for row in rows]

    def _fetch_project(self, project_id: int) -> Project:
        with open_connection(self._settings) as session:
            return _project_from_row(
                session.require_one(SELECT_PROJECT_BY_ID, (project_id,))
            )

    def _update_owner_row(
        self, session: DatabaseSession, project_id: int, owner_id: int
    ) -> Project:
        return _project_from_row(
            session.require_one(UPDATE_PROJECT_OWNER, (owner_id, project_id))
        )

    def _name_is_registered(self, owner_id: int, name: str) -> bool:
        with open_connection(self._settings) as session:
            return session.has_matching_row(
                SELECT_PROJECT_NAME_FOR_OWNER, (owner_id, name)
            )


def _project_from_row(row: DatabaseRow) -> Project:
    return Project(
        id=row.integer(COLUMN_ID),
        name=row.text(COLUMN_NAME),
        owner_id=row.integer(COLUMN_OWNER_ID),
    )
