"""Move a project and its assets to a new owner in one transaction."""

from certwatch.config.settings import Settings
from certwatch.db.connection import open_transaction
from certwatch.db.session import DatabaseQueryError
from certwatch.domain.project import Project
from certwatch.errors import CertWatchError
from certwatch.repositories.asset_repository import PostgresAssetRepository
from certwatch.repositories.project_repository import PostgresProjectRepository


class ProjectReassignmentError(CertWatchError):
    """Raised when a project handover cannot be saved."""


class PostgresProjectReassignmentWriter:
    def __init__(
        self,
        settings: Settings,
        projects: PostgresProjectRepository,
        assets: PostgresAssetRepository,
    ) -> None:
        self._settings = settings
        self._projects = projects
        self._assets = assets

    def reassign(self, project_id: int, owner_id: int) -> Project:
        try:
            return self._write_reassignment(project_id, owner_id)
        except DatabaseQueryError as error:
            raise ProjectReassignmentError(
                f"Could not reassign project #{project_id}."
            ) from error

    def _write_reassignment(self, project_id: int, owner_id: int) -> Project:
        with open_transaction(self._settings) as session:
            project = self._projects.update_owner(session, project_id, owner_id)
            self._assets.update_owners_for_project(session, project_id, owner_id)
            return project
