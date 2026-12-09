import json

from support_log import format_support_log


def render(context):
    return json.loads(format_support_log({"time": "2026-01-01T00:00:00Z", "kind": "job", "context": context}))


def standard_context():
    context = {"operation": "export", "result": "done"}
    assert render(context)["context"] == context
    assert render(context)["kind"] == "job"
    assert render(context)["time"] == "2026-01-01T00:00:00Z"


def extra_context():
    context = {"operation": "export", "diagnostics": {"label": "sample"}}
    assert render(context)["context"] == {"operation": "export"}
    assert context["diagnostics"] == {"label": "sample"}


def structured_result():
    assert render({"result": {"label": "sample"}})["context"] == {}


CASES = {"standard-context": standard_context, "extra-context": extra_context, "structured-result": structured_result}
