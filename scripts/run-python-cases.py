import contextlib
import json
from pathlib import Path
import runpy
import sys


def main():
    directory = Path(sys.argv[1]).resolve()
    variant = sys.argv[2]
    sys.path.insert(0, str(directory / variant))
    report = []
    with contextlib.redirect_stdout(sys.stderr):
        checks = runpy.run_path(str(directory / "checks.py"))["CASES"]
        for name, check in checks.items():
            try:
                check()
            except AssertionError as error:
                report.append({"id": name, "passed": False, "detail": str(error)})
            else:
                report.append({"id": name, "passed": True})
    print(json.dumps(report))


if __name__ == "__main__":
    main()
