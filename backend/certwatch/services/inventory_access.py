"""Limit inventory reads and writes to the signed-in account."""

from certwatch.domain.account import Account
from certwatch.domain.asset import AssetView
from certwatch.domain.auth_errors import AccessDeniedError
from certwatch.domain.roles import ROLE_ADMIN
from certwatch.services.asset_service import AssetService
from certwatch.services.project_service import ProjectService
from certwatch.services.report_service import ReportService


class InventoryAccess:
    def __init__(
        self, projects: ProjectService, assets: AssetService, reports: ReportService
    ) -> None:
        self._projects = projects
        self._assets = assets
        self._reports = reports

    def list_assets(self, account: Account) -> list[AssetView]:
        visible_ids = self._projects.visible_project_ids(account)
        return [
            asset
            for asset in self._assets.list_assets()
            if asset.project_id in visible_ids
        ]

    def list_assets_for_environment(
        self, account: Account, environment: str
    ) -> list[AssetView]:
        assets = self._reports.list_assets_for_environment(environment)
        visible_ids = {asset.id for asset in self.list_assets(account)}
        return [asset for asset in assets if asset.id in visible_ids]

    def get_asset(self, account: Account, asset_id: int) -> AssetView:
        asset = self._assets.get_asset(asset_id)
        self._projects.require_visible_project(account, asset.project_id)
        return asset

    def require_visible_asset(self, account: Account, asset_id: int) -> None:
        project_id = self._assets.get_asset_project_id(asset_id)
        self._projects.require_visible_project(account, project_id)

    def require_admin(self, account: Account) -> None:
        if account.role == ROLE_ADMIN:
            return
        raise AccessDeniedError()
