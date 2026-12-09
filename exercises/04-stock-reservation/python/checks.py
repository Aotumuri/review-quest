from reservation import reserve
from stock_store import StockStore


def available_stock():
    store = StockStore({"notebook": 3})
    assert reserve(store, "notebook", 3)
    assert store.quantity("notebook") == 0
    assert not reserve(store, "notebook", 1)
    assert not reserve(store, "unknown", 1)


def zero_quantity():
    store = StockStore({"notebook": 3})
    assert (reserve(store, "notebook", 0), store.quantity("notebook")) == (False, 3)


def negative_quantity():
    store = StockStore({"notebook": 3})
    assert (reserve(store, "notebook", -2), store.quantity("notebook")) == (False, 3)


CASES = {"available-stock": available_stock, "zero-quantity": zero_quantity, "negative-quantity": negative_quantity}
