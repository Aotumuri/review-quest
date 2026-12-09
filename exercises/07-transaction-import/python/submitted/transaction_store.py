from dataclasses import dataclass


@dataclass(frozen=True)
class Transaction:
    external_id: str
    amount: int


class TransactionStore:
    def __init__(self):
        self.entries: list[Transaction] = []

    def transaction_ids(self) -> set[str]:
        return {entry.external_id for entry in self.entries}

    def append_all(self, rows: list[Transaction]) -> None:
        self.entries.extend(rows)
