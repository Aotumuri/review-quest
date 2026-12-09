import csv
from dataclasses import dataclass
from io import StringIO


@dataclass(frozen=True)
class SaleRow:
    shop: str
    kind: str
    amount: int


def read_sales(csv_text: str):
    for row in csv.DictReader(StringIO(csv_text)):
        yield SaleRow(row["shop"], row["kind"], int(row["amount"]))
