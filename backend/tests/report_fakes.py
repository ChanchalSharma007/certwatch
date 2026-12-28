"""In-memory fakes for report service tests."""

from dataclasses import dataclass
from datetime import date

from certwatch.domain.owner import Owner
from certwatch.domain.report import AssetSummary
from certwatch.services.asset_service import AssetService
from certwatch.services.report_service import ReportService
from tests.asset_fakes import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    TEST_TODAY,
    InMemoryAssetRepository,
    asset_service,
)
from tests.owner_fakes import InMemoryOwnerLookup
from tests.project_fakes import projects_with_default


@dataclass(frozen=True)
class ReportHarness:
    reports: ReportService
    assets: AssetService

    def summary_of_all_assets(self) -> AssetSummary:
        return self.reports.build_summary_from(self.assets.list_assets())


def harness_with_default_owner(today: date = TEST_TODAY) -> ReportHarness:
    owners = InMemoryOwnerLookup()
    owners.add(
        Owner(id=DEFAULT_OWNER_ID, name=DEFAULT_OWNER_NAME, email=DEFAULT_OWNER_EMAIL)
    )
    assets = asset_service(
        InMemoryAssetRepository(), owners, today, projects_with_default()
    )
    return ReportHarness(reports=ReportService(assets), assets=assets)
