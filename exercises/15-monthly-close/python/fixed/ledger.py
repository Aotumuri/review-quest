from dataclasses import dataclass
from datetime import date, datetime


@dataclass(frozen=True)
class LedgerEntry:
    occurred_on: date
    recorded_at: datetime
    cents: int


def entries_for_month(entries: list[LedgerEntry], month: str):
    return (entry for entry in entries if entry.occurred_on.isoformat()[:7] == month)
