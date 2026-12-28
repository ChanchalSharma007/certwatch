"""HTTP routes for asset add, view, update, and delete."""

from dataclasses import replace
from http import HTTPStatus
from typing import TypeVar

from fastapi import APIRouter, Depends

from certwatch.api.api_messages import ASSET_PATH, ASSETS_PATH
from certwatch.api.auth_access import current_account
from certwatch.api.json_mapping import asset_view_json
from certwatch.api.request_models import (
    AssetWriteRequest,
    asset_update_from_request,
    new_asset_from_request,
)
from certwatch.api.service_access import current_services
from certwatch.domain.account import Account
from certwatch.domain.asset import AssetUpdate, NewAsset
from certwatch.service_wiring import AppServices

asset_router = APIRouter()
AssetWrite = TypeVar("AssetWrite", NewAsset, AssetUpdate)


@asset_router.post(ASSETS_PATH, status_code=HTTPStatus.CREATED)
def add_asset(
    payload: AssetWriteRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    new_asset = _asset_for_visible_project(
        account, services, new_asset_from_request(payload)
    )
    saved_asset = services.assets.add_asset(new_asset)
    return asset_view_json(services.inventory.get_asset(account, saved_asset.id))


@asset_router.get(ASSET_PATH)
def view_asset(
    asset_id: int,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    return asset_view_json(services.inventory.get_asset(account, asset_id))


@asset_router.put(ASSET_PATH)
def update_asset(
    asset_id: int,
    payload: AssetWriteRequest,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> dict[str, object]:
    services.inventory.require_visible_asset(account, asset_id)
    asset_update = _asset_for_visible_project(
        account, services, asset_update_from_request(payload)
    )
    services.assets.update_asset(asset_id, asset_update)
    return asset_view_json(services.inventory.get_asset(account, asset_id))


@asset_router.delete(ASSET_PATH, status_code=HTTPStatus.NO_CONTENT)
def delete_asset(
    asset_id: int,
    account: Account = Depends(current_account),
    services: AppServices = Depends(current_services),
) -> None:
    services.inventory.require_visible_asset(account, asset_id)
    services.assets.delete_asset(asset_id)


def _asset_for_visible_project(
    account: Account,
    services: AppServices,
    asset_write: AssetWrite,
) -> AssetWrite:
    project = services.projects.require_visible_project(account, asset_write.project_id)
    return replace(asset_write, owner_id=project.owner_id)
