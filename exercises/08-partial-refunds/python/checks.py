from refund_store import Order, RefundStore
from refunds import refund


def full_refund():
    store = RefundStore({"order": Order(3, 1200)})
    assert refund(store, "order", 3) == 1200


def allocated_remainder():
    store = RefundStore({"order": Order(3, 1000)})
    assert [refund(store, "order", 1) for _ in range(3)] == [333, 333, 334]


def remaining_units():
    store = RefundStore({"order": Order(3, 1200)})
    refund(store, "order", 2)
    try:
        refund(store, "order", 2)
    except ValueError:
        assert store.history == [("order", 2, 800)]
    else:
        raise AssertionError("expected refusal")


CASES = {"full-refund": full_refund, "allocated-remainder": allocated_remainder, "remaining-units": remaining_units}
