import csv
from collections.abc import Iterable
from typing import TextIO


def write_rows(handle: TextIO, rows: Iterable[tuple[str, int]]) -> None:
    writer = csv.writer(handle)
    writer.writerow(("sku", "quantity"))
    writer.writerows(list(rows))
