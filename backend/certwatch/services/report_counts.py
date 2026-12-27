"""Count classified assets by expiry status and environment."""

from certwatch.domain.asset import AssetView
from certwatch.domain.asset_values import ALLOWED_ENVIRONMENTS
from certwatch.domain.report import GroupCount

EMPTY_COUNT = 0
COUNT_STEP = 1


def status_count(
    classified_assets: list[AssetView], expiry_status: str
) -> int:
    return len(
        [
            asset
            for asset in classified_assets
            if asset.expiry_status == expiry_status
        ]
    )


def environment_counts(
    classified_assets: list[AssetView],
) -> tuple[GroupCount, ...]:
    counts = _counts_by_environment(classified_assets)
    ordered_labels = _environment_labels(counts)
    return _group_counts(ordered_labels, counts)


def _counts_by_environment(
    classified_assets: list[AssetView],
) -> dict[str, int]:
    counts: dict[str, int] = {}
    for asset in classified_assets:
        environment = asset.environment
        counts[environment] = counts.get(environment, EMPTY_COUNT) + COUNT_STEP
    return counts


def _environment_labels(counts: dict[str, int]) -> list[str]:
    known_labels = [
        environment
        for environment in ALLOWED_ENVIRONMENTS
        if environment in counts
    ]
    extra_labels = sorted(
        environment
        for environment in counts
        if environment not in ALLOWED_ENVIRONMENTS
    )
    return [*known_labels, *extra_labels]


def _group_counts(
    labels: list[str], counts: dict[str, int]
) -> tuple[GroupCount, ...]:
    return tuple(
        GroupCount(label=label, count=counts[label]) for label in labels
    )
