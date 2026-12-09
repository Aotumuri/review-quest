from transaction_store import Transaction, TransactionStore


def import_transactions(rows: list[Transaction], store: TransactionStore) -> int:
    store.append_all(rows)
    return len(rows)
