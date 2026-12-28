"""Translate database failures into repository and domain errors."""

from collections.abc import Callable
from types import TracebackType
from typing import Self

from certwatch.db.session import DatabaseQueryError
from certwatch.errors import CertWatchError

ErrorBuilder = Callable[[], CertWatchError]


class ErrorTranslation:
    """Context manager that swaps database failures for clearer errors."""

    def __init__(self) -> None:
        self._replacements: list[tuple[type[DatabaseQueryError], ErrorBuilder]] = []

    def replacing(
        self, failure: type[DatabaseQueryError], replacement: ErrorBuilder
    ) -> Self:
        # Later replacements are more specific, so they are checked first.
        self._replacements.insert(0, (failure, replacement))
        return self

    def __enter__(self) -> None:
        return None

    def __exit__(
        self,
        error_type: type[BaseException] | None,
        error: BaseException | None,
        traceback: TracebackType | None,
    ) -> None:
        for failure, replacement in self._replacements:
            if isinstance(error, failure):
                raise replacement() from error


def translating_database_errors(
    error_type: type[CertWatchError], message: str
) -> ErrorTranslation:
    return ErrorTranslation().replacing(DatabaseQueryError, lambda: error_type(message))


def replacing_failure(
    failure: type[DatabaseQueryError], replacement: ErrorBuilder
) -> ErrorTranslation:
    return ErrorTranslation().replacing(failure, replacement)
