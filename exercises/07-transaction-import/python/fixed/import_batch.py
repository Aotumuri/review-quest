from transaction_store import Transaction, TransactionStore


def import_transactions(rows: list[Transaction], store: TransactionStore) -> int:
    known_ids = store.transaction_ids()
    pending = []
    for row in rows:
        if row.external_id in known_ids:
            continue
        known_ids.add(row.external_id)
        pending.append(row)
    store.append_all(pending)
    return len(pending)
