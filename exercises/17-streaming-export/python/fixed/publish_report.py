from collections.abc import Iterable
from pathlib import Path
from tempfile import NamedTemporaryFile

from csv_output import write_rows


def publish_report(target: Path, rows: Iterable[tuple[str, int]]) -> None:
    temporary = NamedTemporaryFile(
        mode="w", dir=target.parent, encoding="utf-8", newline="", delete=False,
    )
    path = Path(temporary.name)
    try:
        with temporary:
            write_rows(temporary, rows)
        path.replace(target)
    finally:
        path.unlink(missing_ok=True)
