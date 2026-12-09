from allocation import refund_cents
from refund_store import RefundStore


def refund(store: RefundStore, order_id: str, units: int) -> int:
    order = store.orders[order_id]
    already_returned = store.returned_units(order_id)
    if units <= 0 or units > order.units - already_returned:
        raise ValueError("return exceeds refundable units")
    amount = refund_cents(order.paid_cents, order.units, already_returned, units)
    store.record(order_id, units, amount)
    return amount
