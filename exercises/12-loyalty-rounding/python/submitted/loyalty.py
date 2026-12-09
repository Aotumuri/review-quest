from cart_lines import CartLine, cents_for_order


def points(lines: list[CartLine], cents_per_point: int) -> int:
    return sum(round(cents_for_order([line]) / cents_per_point) for line in lines)
