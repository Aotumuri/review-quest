class StockStore:
    def __init__(self, quantities: dict[str, int]):
        self._quantities = dict(quantities)

    def quantity(self, sku: str) -> int | None:
        return self._quantities.get(sku)

    def set_quantity(self, sku: str, quantity: int) -> None:
        self._quantities[sku] = quantity
