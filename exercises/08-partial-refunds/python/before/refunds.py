from refund_store import RefundStore


def refund(store: RefundStore, order_id: str) -> int:
    order = store.orders[order_id]
    if store.returned_units(order_id):
        raise ValueError("order has already been returned")
    amount = order.paid_cents
    store.record(order_id, order.units, amount)
    return amount
