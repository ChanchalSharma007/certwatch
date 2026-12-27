"""Hand a project and its assets to another owner."""

from dataclasses import dataclass
from typing import Protocol

from certwatch.domain.account import Account
from certwatch.domain.auth_errors import AccessDeniedError
from certwatch.domain.owner import Owner
from certwatch.domain.project import Project, ProjectView
from certwatch.domain.project_errors import (
    DuplicateProjectNameError,
    ProjectValidationError,
)
from certwatch.services.project_messages import SAME_PROJECT_OWNER


class ProjectLookup(Protocol):
    def get_by_id(self, project_id: int) -> Project: ...

    def name_exists_for_owner(self, owner_id: int, name: str) -> bool: ...


class OwnerLookup(Protocol):
    def get_by_id(self, owner_id: int) -> Owner: ...


class ProjectReassignmentStore(Protocol):
    def reassign(self, project_id: int, owner_id: int) -> Project: ...


class ProjectVisibility(Protocol):
    def require_visible_project(
        self, account: Account, project_id: int
    ) -> Project: ...

    def view_project(self, project_id: int) -> ProjectView: ...


@dataclass(frozen=True)
class ProjectReassignmentDependencies:
    projects: ProjectLookup
    owners: OwnerLookup
    store: ProjectReassignmentStore
    visibility: ProjectVisibility


class ProjectReassignmentService:
    def __init__(self, dependencies: ProjectReassignmentDependencies) -> None:
        self._projects = dependencies.projects
        self._owners = dependencies.owners
        self._store = dependencies.store
        self._visibility = dependencies.visibility

    def reassign_project(
        self, account: Account, project_id: int, new_owner_id: int
    ) -> ProjectView:
        project = self._visibility.require_visible_project(account, project_id)
        self._require_current_owner(account, project)
        self._require_new_owner(project, new_owner_id)
        self._store.reassign(project_id, new_owner_id)
        return self._visibility.view_project(project_id)

    def _require_current_owner(self, account: Account, project: Project) -> None:
        if account.owner_id == project.owner_id:
            return
        raise AccessDeniedError()

    def _require_new_owner(self, project: Project, new_owner_id: int) -> None:
        if new_owner_id == project.owner_id:
            raise ProjectValidationError(SAME_PROJECT_OWNER)
        self._owners.get_by_id(new_owner_id)
        if self._projects.name_exists_for_owner(new_owner_id, project.name):
            raise DuplicateProjectNameError(project.name)
