def refund_cents(paid_cents: int, purchased_units: int, already_returned: int, requested_units: int) -> int:
    previous = paid_cents * already_returned // purchased_units
    updated = paid_cents * (already_returned + requested_units) // purchased_units
    return updated - previous
