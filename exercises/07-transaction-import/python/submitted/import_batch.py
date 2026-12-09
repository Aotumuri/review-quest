from transaction_store import Transaction, TransactionStore


def import_transactions(rows: list[Transaction], store: TransactionStore) -> int:
    known_ids = store.transaction_ids()
    pending = [row for row in rows if row.external_id not in known_ids]
    store.append_all(pending)
    return len(pending)
