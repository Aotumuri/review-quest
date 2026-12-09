def refund_cents(paid_cents: int, purchased_units: int, requested_units: int) -> int:
    return paid_cents * requested_units // purchased_units
