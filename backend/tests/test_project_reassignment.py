"""Checks for project handover rules."""

import pytest

from certwatch.domain.account import Account
from certwatch.domain.auth_errors import AccessDeniedError
from certwatch.domain.owner_errors import OwnerNotFoundError
from certwatch.domain.project_errors import (
    DuplicateProjectNameError,
    ProjectNotFoundError,
    ProjectValidationError,
)
from certwatch.domain.roles import ROLE_ADMIN, ROLE_OWNER
from certwatch.services.project_messages import SAME_PROJECT_OWNER
from certwatch.services.project_reassignment_service import (
    ProjectReassignmentDependencies,
    ProjectReassignmentService,
)
from certwatch.services.project_service import ProjectService
from tests.asset_builders import valid_new_asset
from tests.asset_fakes import InMemoryAssetRepository, asset_service
from tests.owner_builders import (
    DEFAULT_OWNER,
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    MISSING_OWNER_ID,
    SECOND_OWNER,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_ID,
    SECOND_OWNER_NAME,
)
from tests.owner_fakes import InMemoryOwnerLookup
from tests.project_fakes import (
    DEFAULT_PROJECT_NAME,
    InMemoryProjectRepository,
)
from tests.project_reassignment_fakes import InMemoryProjectReassignmentStore

FIRST_PROJECT_ID = 1
MISSING_PROJECT_ID = 9


def test_reassign_project_changes_the_project_owner() -> None:
    harness = _Harness()

    updated = harness.reassignment.reassign_project(
        _alice_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
    )

    assert updated.owner_id == SECOND_OWNER_ID
    assert updated.owner_name == SECOND_OWNER_NAME


def test_reassign_project_moves_every_asset_to_the_new_owner() -> None:
    harness = _Harness()
    harness.assets.add_asset(valid_new_asset())

    harness.reassignment.reassign_project(
        _alice_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
    )

    assert harness.assets.get_asset(1).owner_id == SECOND_OWNER_ID
    assert harness.assets.get_asset(1).owner_name == SECOND_OWNER_NAME


def test_reassign_project_keeps_the_project_name() -> None:
    harness = _Harness()

    updated = harness.reassignment.reassign_project(
        _alice_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
    )

    assert updated.name == DEFAULT_PROJECT_NAME


def test_reassign_project_rejects_the_current_owner() -> None:
    harness = _Harness()

    with pytest.raises(ProjectValidationError, match=SAME_PROJECT_OWNER):
        harness.reassignment.reassign_project(
            _alice_account(), FIRST_PROJECT_ID, DEFAULT_OWNER_ID
        )


def test_reassign_project_rejects_a_missing_owner() -> None:
    harness = _Harness()

    with pytest.raises(OwnerNotFoundError):
        harness.reassignment.reassign_project(
            _alice_account(), FIRST_PROJECT_ID, MISSING_OWNER_ID
        )


def test_reassign_project_rejects_a_missing_project() -> None:
    harness = _Harness()

    with pytest.raises(ProjectNotFoundError):
        harness.reassignment.reassign_project(
            _alice_account(), MISSING_PROJECT_ID, SECOND_OWNER_ID
        )


def test_reassign_project_rejects_another_owners_project() -> None:
    harness = _Harness()

    with pytest.raises(AccessDeniedError):
        harness.reassignment.reassign_project(
            _bob_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
        )


def test_admin_cannot_reassign_a_project() -> None:
    harness = _Harness()

    with pytest.raises(AccessDeniedError):
        harness.reassignment.reassign_project(
            _admin_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
        )


def test_reassign_project_rejects_a_duplicate_name_for_the_new_owner() -> None:
    harness = _Harness()
    harness.projects_store.add(DEFAULT_PROJECT_NAME, SECOND_OWNER_ID)

    with pytest.raises(DuplicateProjectNameError):
        harness.reassignment.reassign_project(
            _alice_account(), FIRST_PROJECT_ID, SECOND_OWNER_ID
        )


def test_rejected_reassignment_leaves_the_project_owner_unchanged() -> None:
    harness = _Harness()

    with pytest.raises(OwnerNotFoundError):
        harness.reassignment.reassign_project(
            _alice_account(), FIRST_PROJECT_ID, MISSING_OWNER_ID
        )

    assert harness.projects_store.get_by_id(FIRST_PROJECT_ID).owner_id == (
        DEFAULT_OWNER_ID
    )


class _Harness:
    def __init__(self) -> None:
        self.projects_store = InMemoryProjectRepository()
        self.projects_store.add(DEFAULT_PROJECT_NAME, DEFAULT_OWNER_ID)
        owners = InMemoryOwnerLookup()
        owners.add(DEFAULT_OWNER)
        owners.add(SECOND_OWNER)
        asset_repository = InMemoryAssetRepository()
        self.assets = asset_service(
            asset_repository, owners, projects=self.projects_store
        )
        projects = ProjectService(self.projects_store, owners, self.assets)
        self.reassignment = ProjectReassignmentService(
            ProjectReassignmentDependencies(
                projects=self.projects_store,
                owners=owners,
                store=InMemoryProjectReassignmentStore(
                    self.projects_store, asset_repository
                ),
                visibility=projects,
            )
        )


def _alice_account() -> Account:
    return Account(
        id=2,
        email=DEFAULT_OWNER_EMAIL,
        role=ROLE_OWNER,
        owner_id=DEFAULT_OWNER_ID,
        is_active=True,
        display_name=DEFAULT_OWNER_NAME,
    )


def _bob_account() -> Account:
    return Account(
        id=3,
        email=SECOND_OWNER_EMAIL,
        role=ROLE_OWNER,
        owner_id=SECOND_OWNER_ID,
        is_active=True,
        display_name=SECOND_OWNER_NAME,
    )


def _admin_account() -> Account:
    return Account(
        id=1,
        email="admin@example.com",
        role=ROLE_ADMIN,
        owner_id=None,
        is_active=True,
        display_name="Administrator",
    )
