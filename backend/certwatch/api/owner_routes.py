"""HTTP routes for owner add, list, and update."""

from http import HTTPStatus

from fastapi import APIRouter, Depends

from certwatch.api.api_messages import OWNER_PATH, OWNERS_PATH
from certwatch.api.auth_access import current_account
from certwatch.api.json_mapping import admin_owner_json, owner_json
from certwatch.api.request_models import OwnerCreateRequest, OwnerUpdateRequest
from certwatch.api.service_access import current_services
from certwatch.domain.account import Account
from certwatch.domain.owner import Owner
from certwatch.domain.roles import ROLE_ADMIN
from certwatch.service_wiring import AppServices

owner_router = APIRouter()


@owner_router.post(OWNERS_PATH, status_code=HTTPStatus.CREATED)
def add_owner(
    payload: OwnerCreateRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    services.inventory.require_admin(account)
    owner = services.owners.add_owner(payload.name, payload.email)
    services.auth.add_owner_account(owner, payload.password)
    return _owner_payload(account, owner, services)


@owner_router.get(OWNERS_PATH)
def list_owners(
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> list[dict[str, object]]:
    return [
        _owner_payload(account, owner, services)
        for owner in services.owners.list_owners()
    ]


@owner_router.put(OWNER_PATH)
def update_owner(
    owner_id: int,
    payload: OwnerUpdateRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    services.inventory.require_admin(account)
    owner = services.owner_logins.update_owner(
        owner_id, payload.name, payload.email, payload.password
    )
    return _owner_payload(account, owner, services)


def _owner_payload(
    account: Account, owner: Owner, services: AppServices
) -> dict[str, object]:
    if account.role != ROLE_ADMIN:
        return owner_json(owner)
    password = services.auth.copyable_password_for_owner(owner.id)
    return admin_owner_json(owner, password)
