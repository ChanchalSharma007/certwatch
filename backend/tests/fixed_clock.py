"""Clock that returns a chosen date."""

from datetime import UTC, date, datetime, time, timedelta

NOON = time(12, 0)


class FixedClock:
    def __init__(self, today: date) -> None:
        self._today = today

    def today(self) -> date:
        return self._today

    def now(self) -> datetime:
        return datetime.combine(self._today, NOON, tzinfo=UTC)

    def advance(self, elapsed: timedelta) -> None:
        self._today += elapsed
