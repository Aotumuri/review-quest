from stock_store import StockStore


def reserve(store: StockStore, sku: str, quantity: int) -> bool:
    available = store.quantity(sku)
    if available is None or available < quantity:
        return False
    store.set_quantity(sku, available - quantity)
    return True
