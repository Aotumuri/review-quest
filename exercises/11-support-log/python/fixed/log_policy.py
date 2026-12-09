def public_context(context: dict) -> dict:
    return {
        key: context[key]
        for key in ("operation", "result")
        if isinstance(context.get(key), str)
    }
