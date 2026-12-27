"""In-memory store for project handover tests."""

from certwatch.domain.project import Project
from tests.asset_fakes import InMemoryAssetRepository
from tests.project_fakes import InMemoryProjectRepository


class InMemoryProjectReassignmentStore:
    def __init__(
        self,
        projects: InMemoryProjectRepository,
        assets: InMemoryAssetRepository,
    ) -> None:
        self._projects = projects
        self._assets = assets

    def reassign(self, project_id: int, owner_id: int) -> Project:
        project = self._projects.replace_owner(project_id, owner_id)
        self._assets.update_owners_for_project(project_id, owner_id)
        return project
