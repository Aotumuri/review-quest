from ledger import LedgerEntry, entries_for_month


def monthly_total(entries: list[LedgerEntry], month: str) -> int:
    return sum(entry.cents for entry in entries_for_month(entries, month))
