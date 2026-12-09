from dataclasses import dataclass


@dataclass(frozen=True)
class Order:
    units: int
    paid_cents: int


class RefundStore:
    def __init__(self, orders: dict[str, Order]):
        self.orders = orders
        self.history: list[tuple[str, int, int]] = []

    def returned_units(self, order_id: str) -> int:
        return sum(units for key, units, _ in self.history if key == order_id)

    def record(self, order_id: str, units: int, cents: int) -> None:
        self.history.append((order_id, units, cents))
