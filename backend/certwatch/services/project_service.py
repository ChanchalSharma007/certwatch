"""Project registration, listing, detail, and visibility."""

from typing import Protocol

from certwatch.domain.account import Account
from certwatch.domain.asset import AssetView
from certwatch.domain.auth_errors import AccessDeniedError
from certwatch.domain.ports import OwnerLookup
from certwatch.domain.project import Project, ProjectSummary, ProjectView
from certwatch.domain.project_errors import (
    DuplicateProjectNameError,
    ProjectValidationError,
)
from certwatch.domain.roles import ROLE_ADMIN
from certwatch.services.project_messages import (
    EMPTY_PROJECT_NAME,
    MISSING_PROJECT_OWNER,
)
from certwatch.services.project_view import project_summary, project_view


class ProjectStore(Protocol):
    def add(self, name: str, owner_id: int) -> Project: ...

    def list_all(self) -> list[Project]: ...

    def list_for_owner(self, owner_id: int) -> list[Project]: ...

    def get_by_id(self, project_id: int) -> Project: ...

    def name_exists_for_owner(self, owner_id: int, name: str) -> bool: ...


class AssetCatalog(Protocol):
    def list_assets(self) -> list[AssetView]: ...

    def list_assets_for_project(self, project_id: int) -> list[AssetView]: ...


class ProjectService:
    def __init__(
        self,
        projects: ProjectStore,
        owners: OwnerLookup,
        assets: AssetCatalog,
    ) -> None:
        self._projects = projects
        self._owners = owners
        self._assets = assets

    def add_project_for_account(
        self, account: Account, name: str, requested_owner_id: int | None
    ) -> Project:
        return self.add_project(name, _project_owner_id(account, requested_owner_id))

    def add_project(self, name: str, owner_id: int) -> Project:
        cleaned_name = _require_name(name)
        self._owners.get_by_id(owner_id)
        if self._projects.name_exists_for_owner(owner_id, cleaned_name):
            raise DuplicateProjectNameError(cleaned_name)
        return self._projects.add(cleaned_name, owner_id)

    def list_projects(self, account: Account) -> list[ProjectView]:
        assets = self._assets.list_assets()
        owner_names = self._owner_names()
        return [
            self._project_view(project, assets, owner_names)
            for project in self._visible_projects(account)
        ]

    def visible_project_ids(self, account: Account) -> set[int]:
        return {project.id for project in self._visible_projects(account)}

    def get_project(self, account: Account, project_id: int) -> ProjectView:
        self.require_visible_project(account, project_id)
        return self.view_project(project_id)

    def view_project(self, project_id: int) -> ProjectView:
        project = self._projects.get_by_id(project_id)
        return self._project_view(
            project,
            self._assets.list_assets_for_project(project_id),
            self._owner_names(),
        )

    def list_project_assets(self, account: Account, project_id: int) -> list[AssetView]:
        self.require_visible_project(account, project_id)
        return self._assets.list_assets_for_project(project_id)

    def build_summary(self, account: Account) -> ProjectSummary:
        return project_summary(tuple(self.list_projects(account)))

    def require_visible_project(self, account: Account, project_id: int) -> Project:
        project = self._projects.get_by_id(project_id)
        self._require_visible(account, project)
        return project

    def _visible_projects(self, account: Account) -> list[Project]:
        if account.role == ROLE_ADMIN:
            return self._projects.list_all()
        if account.owner_id is None:
            raise AccessDeniedError()
        return self._projects.list_for_owner(account.owner_id)

    def _require_visible(self, account: Account, project: Project) -> None:
        if account.role == ROLE_ADMIN:
            return
        if account.owner_id == project.owner_id:
            return
        raise AccessDeniedError()

    def _owner_names(self) -> dict[int, str]:
        return {owner.id: owner.name for owner in self._owners.list_all()}

    def _project_view(
        self,
        project: Project,
        assets: list[AssetView],
        owner_names: dict[int, str],
    ) -> ProjectView:
        owner_name = self._owner_name(project.owner_id, owner_names)
        return project_view(project, owner_name, assets)

    def _owner_name(self, owner_id: int, owner_names: dict[int, str]) -> str:
        cached_name = owner_names.get(owner_id)
        if cached_name is not None:
            return cached_name
        return self._owners.get_by_id(owner_id).name


def _project_owner_id(account: Account, requested_owner_id: int | None) -> int:
    if account.role == ROLE_ADMIN:
        if requested_owner_id is None:
            raise ProjectValidationError(MISSING_PROJECT_OWNER)
        return requested_owner_id
    if account.owner_id is None:
        raise AccessDeniedError()
    return account.owner_id


def _require_name(name: str) -> str:
    cleaned_name = name.strip()
    if cleaned_name == "":
        raise ProjectValidationError(EMPTY_PROJECT_NAME)
    return cleaned_name
