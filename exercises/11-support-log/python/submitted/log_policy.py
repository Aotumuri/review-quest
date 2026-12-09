def public_context(context: dict) -> dict:
    hidden = {"customer_email", "display_name"}
    return {key: value for key, value in context.items() if key not in hidden}
