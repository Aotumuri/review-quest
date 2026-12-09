from dataclasses import dataclass


@dataclass(frozen=True)
class CartLine:
    unit_cents: int
    quantity: int


def cents_for_order(lines: list[CartLine]) -> int:
    return sum(line.unit_cents * line.quantity for line in lines)
