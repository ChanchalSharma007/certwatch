"""Lookup interfaces shared across services and repositories."""

from typing import Protocol

from certwatch.domain.owner import Owner
from certwatch.domain.project import Project


class OwnerFinder(Protocol):
    def get_by_id(self, owner_id: int) -> Owner: ...


class OwnerLookup(OwnerFinder, Protocol):
    def list_all(self) -> list[Owner]: ...


class ProjectFinder(Protocol):
    def get_by_id(self, project_id: int) -> Project: ...


class ProjectLookup(ProjectFinder, Protocol):
    def list_all(self) -> list[Project]: ...
