from cart_lines import CartLine, cents_for_order


def points(lines: list[CartLine], cents_per_point: int) -> int:
    whole, remainder = divmod(cents_for_order(lines), cents_per_point)
    return whole + int(remainder * 2 >= cents_per_point)
