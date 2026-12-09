from import_batch import import_transactions
from transaction_store import Transaction, TransactionStore


def previously_saved():
    store = TransactionStore()
    assert import_transactions([Transaction("x", 100)], store) == 1
    assert import_transactions([Transaction("x", 200), Transaction("y", 90)], store) == 1
    assert store.entries == [Transaction("x", 100), Transaction("y", 90)]


def duplicates_within_batch():
    store = TransactionStore()
    assert import_transactions([Transaction("x", 100), Transaction("x", 200)], store) == 1
    assert store.entries == [Transaction("x", 100)]


CASES = {"previously-saved": previously_saved, "duplicates-within-batch": duplicates_within_batch}
