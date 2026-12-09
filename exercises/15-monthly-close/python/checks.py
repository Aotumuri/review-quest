from datetime import date, datetime

from close_month import close_month
from ledger import LedgerEntry
from statement_store import StatementStore

MONTH = "2026-03"
CUTOFF = datetime.fromisoformat("2026-04-01T00:00:00+00:00")
LATER = datetime.fromisoformat("2026-04-01T01:00:00+00:00")
SALE = LedgerEntry(date(2026, 3, 31), CUTOFF, 1000)
CORRECTION = LedgerEntry(date(2026, 3, 31), LATER, -150)


def normal_close():
    store = StatementStore()
    other = LedgerEntry(date(2026, 2, 28), CUTOFF, 500)
    statement = close_month([SALE, other], store, MONTH, CUTOFF)
    assert statement.total_cents == 1000
    assert store.get(MONTH) == statement


def initial_close_cutoff():
    statement = close_month([SALE, CORRECTION], StatementStore(), MONTH, CUTOFF)
    assert statement.total_cents == 1000


def already_closed():
    store = StatementStore()
    first = close_month([SALE], store, MONTH, CUTOFF)
    assert close_month([SALE, CORRECTION], store, MONTH, LATER) == first
    assert store.get(MONTH) == first


CASES = {"normal-close": normal_close, "initial-close-cutoff": initial_close_cutoff, "already-closed": already_closed}
