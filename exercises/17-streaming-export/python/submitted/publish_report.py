from collections.abc import Iterable
from pathlib import Path

from csv_output import write_rows


def publish_report(target: Path, rows: Iterable[tuple[str, int]]) -> None:
    with target.open("w", encoding="utf-8", newline="") as handle:
        write_rows(handle, rows)
