"""Asset summary counts and classified environment lists."""

from typing import Protocol

from certwatch.domain.asset import AssetView
from certwatch.domain.asset_values import (
    EXPIRY_STATUS_DUE_SOON,
    EXPIRY_STATUS_OK,
    EXPIRY_STATUS_OVERDUE,
)
from certwatch.domain.report import AssetSummary
from certwatch.services.asset_validation import require_environment
from certwatch.services.report_counts import environment_counts, status_count


class ClassifiedAssetLister(Protocol):
    def list_assets(self) -> list[AssetView]: ...


class ReportService:
    def __init__(self, assets: ClassifiedAssetLister) -> None:
        self._assets = assets

    def build_summary_from(self, classified_assets: list[AssetView]) -> AssetSummary:
        return AssetSummary(
            total_assets=len(classified_assets),
            overdue_count=status_count(classified_assets, EXPIRY_STATUS_OVERDUE),
            due_soon_count=status_count(classified_assets, EXPIRY_STATUS_DUE_SOON),
            ok_count=status_count(classified_assets, EXPIRY_STATUS_OK),
            counts_by_environment=environment_counts(classified_assets),
        )

    def list_assets_for_environment(self, environment: str) -> list[AssetView]:
        cleaned_environment = require_environment(environment)
        return [
            asset
            for asset in self._assets.list_assets()
            if asset.environment == cleaned_environment
        ]
