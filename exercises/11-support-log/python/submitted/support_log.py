import json

from log_policy import public_context


def format_support_log(event: dict) -> str:
    output = {
        "time": event["time"],
        "kind": event["kind"],
        "context": public_context(event.get("context", {})),
    }
    return json.dumps(output, ensure_ascii=False)
