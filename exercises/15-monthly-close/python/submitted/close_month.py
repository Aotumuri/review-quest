from datetime import datetime

from ledger import LedgerEntry, entries_for_month
from statement_store import Statement, StatementStore


def close_month(
    entries: list[LedgerEntry],
    store: StatementStore,
    month: str,
    cutoff: datetime,
) -> Statement:
    selected = entries_for_month(entries, month)
    statement = Statement(month, cutoff, sum(entry.cents for entry in selected))
    store.save(statement)
    return statement
