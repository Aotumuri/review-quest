from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory

from csv_output import write_rows
from publish_report import publish_report


def normal_export():
    with TemporaryDirectory() as directory:
        target = Path(directory) / "inventory.csv"
        publish_report(target, iter([("PENCIL", 2), ("RULER", 4)]))
        assert target.read_text() == "sku,quantity\nPENCIL,2\nRULER,4\n"


def incremental_output():
    output = StringIO()

    def rows():
        yield "PENCIL", 2
        assert "PENCIL" in output.getvalue()
        yield "RULER", 4

    write_rows(output, rows())
    assert output.getvalue().splitlines()[-1] == "RULER,4"


def preserve_previous_output():
    with TemporaryDirectory() as directory:
        target = Path(directory) / "inventory.csv"
        target.write_text("previous")

        def rows():
            yield "PENCIL", 2
            raise OSError("input interrupted")

        try:
            publish_report(target, rows())
        except OSError:
            assert target.read_text() == "previous"
            assert list(target.parent.iterdir()) == [target]
        else:
            raise AssertionError("expected interrupted input")


CASES = {
    "normal-export": normal_export,
    "incremental-output": incremental_output,
    "preserve-previous-output": preserve_previous_output,
}
