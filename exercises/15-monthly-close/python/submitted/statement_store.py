from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Statement:
    month: str
    cutoff: datetime
    total_cents: int


class StatementStore:
    def __init__(self):
        self._statements: dict[str, Statement] = {}

    def get(self, month: str) -> Statement | None:
        return self._statements.get(month)

    def save(self, statement: Statement) -> None:
        self._statements[statement.month] = statement
